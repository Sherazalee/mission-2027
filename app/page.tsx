"use client";

import { useEffect, useState, type FormEvent } from "react";

import AiCheckin from "@/components/ai-checkin";

import {
  MISSION,
  PHASES,
  DAILY_ROUTINE,
  MISSION_RULES,
  getCurrentPhase,
} from "@/lib/roadmap";

import {
  getCurrentUser,
  signIn,
  signOut,
  loadWorkspace,
  updateTaskStatus,
  updateTaskNotes,
  rescheduleTask,
  saveDailyCheckin,
  saveProject,
  type MissionTask,
  type DailyCheckin,
  type PhaseProject,
  type TaskStatus,
} from "@/lib/mission-db";

const NAVIGATION = [
  "Overview",
  "AI Check-in",
  "Roadmap",
  "Calendar",
  "Daily Log",
  "Projects",
  "Weekly Review",
] as const;

type View = (typeof NAVIGATION)[number];

const panel =
  "rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-sm";

const inputStyle =
  "w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-slate-100 outline-none focus:border-blue-500";

const primaryButton =
  "rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50";

const secondaryButton =
  "rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50";

function todayPK() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function formatDate(date: string) {
  return new Date(
    date + "T00:00:00Z"
  ).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function errorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    return String(error.message);
  }

  return "Something went wrong. Please try again.";
}

function ProgressBar({
  value,
  color = "#287d71",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label="Progress"
      aria-valuenow={Math.min(100, Math.max(0, value))}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-slate-800"
    >
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className={panel}>
      <p className="text-sm text-slate-400">{label}</p>

      <p className="mt-3 text-3xl font-bold tracking-tight text-white">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

function TaskCard({
  task,
  busy,
  onStatus,
  onDetails,
}: {
  task: MissionTask;
  busy: boolean;
  onStatus: (
    task: MissionTask,
    status: TaskStatus
  ) => void;
  onDetails: (
    task: MissionTask,
    notes: string,
    date: string
  ) => void;
}) {
  const phase = PHASES.find(
    (item) => item.id === task.phase
  );

  const completed = task.status === "completed";

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-4">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          aria-label={`Complete ${task.title}`}
          checked={completed}
          disabled={busy}
          onChange={(event) =>
            onStatus(
              task,
              event.target.checked
                ? "completed"
                : "pending"
            )
          }
          className="mt-1 h-5 w-5 shrink-0 accent-blue-500"
        />

        <div className="min-w-0 flex-1">
          <p
            className={`font-medium ${
              completed
                ? "text-slate-500 line-through"
                : "text-slate-100"
            }`}
          >
            {task.title}
          </p>

          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            <span className="font-medium text-blue-400">
              {phase?.title}
            </span>

            <span className="text-slate-500">
              {formatDate(task.due_date)}
            </span>
          </div>
        </div>

        <select
          aria-label={`Status of ${task.title}`}
          disabled={busy}
          value={task.status}
          onChange={(event) =>
            onStatus(
              task,
              event.target.value as TaskStatus
            )
          }
          className="max-w-[120px] rounded-lg border border-slate-700 bg-slate-800 p-2 text-xs text-slate-200"
        >
          <option value="pending">Pending</option>
          <option value="in_progress">
            In Progress
          </option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <details className="mt-3 pl-8">
        <summary className="cursor-pointer text-sm text-slate-400">
          Notes and deadline
        </summary>

        <form
          className="mt-3 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();

            const form = new FormData(
              event.currentTarget
            );

            onDetails(
              task,
              String(form.get("notes") ?? ""),
              String(form.get("date"))
            );
          }}
        >
          <label className="block">
            <span className="mb-2 block text-sm">
              Task notes
            </span>

            <textarea
              name="notes"
              defaultValue={task.notes ?? ""}
              placeholder="What did you learn?"
              className={inputStyle}
              rows={3}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm">
              Deadline
            </span>

            <input
              name="date"
              type="date"
              required
              defaultValue={task.due_date}
              className={inputStyle}
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className={secondaryButton}
          >
            Save details
          </button>
        </form>
      </details>
    </div>
  );
}

function ProjectCard({
  project,
  busy,
  onSave,
}: {
  project: PhaseProject;
  busy: boolean;
  onSave: (project: PhaseProject) => void;
}) {
  const [draft, setDraft] = useState(project);

  const phase = PHASES.find(
    (item) => item.id === project.phase
  );

  useEffect(() => {
    setDraft(project);
  }, [project]);

  return (
    <form
      className={panel + " space-y-4"}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
    >
      <p className="text-sm font-medium text-blue-400">
        Phase {project.phase} · {phase?.title}
      </p>

      <h3 className="text-lg font-semibold text-white">
        {project.title}
      </h3>

      <label className="block">
        <span className="mb-2 block text-sm">
          Status
        </span>

        <select
          value={draft.status}
          onChange={(event) =>
            setDraft({
              ...draft,
              status: event.target.value as TaskStatus,
            })
          }
          className={inputStyle}
        >
          <option value="pending">Pending</option>
          <option value="in_progress">
            In Progress
          </option>
          <option value="completed">Completed</option>
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm">
          GitHub repository
        </span>

        <input
          type="url"
          value={draft.github_url ?? ""}
          onChange={(event) =>
            setDraft({
              ...draft,
              github_url: event.target.value || null,
            })
          }
          placeholder="https://github.com/..."
          className={inputStyle}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm">
          Deployment URL
        </span>

        <input
          type="url"
          value={draft.deployment_url ?? ""}
          onChange={(event) =>
            setDraft({
              ...draft,
              deployment_url:
                event.target.value || null,
            })
          }
          placeholder="https://..."
          className={inputStyle}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm">
          Project notes
        </span>

        <textarea
          value={draft.notes ?? ""}
          onChange={(event) =>
            setDraft({
              ...draft,
              notes: event.target.value,
            })
          }
          placeholder="Achievements and challenges"
          className={inputStyle}
          rows={3}
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className={primaryButton}
      >
        Save project
      </button>
    </form>
  );
}

export default function MissionDashboard() {
  const [today, setToday] = useState(
    MISSION.startDate
  );

  const currentPhase = getCurrentPhase(today);

  const [userId, setUserId] =
    useState<string | null>(null);

  const [userEmail, setUserEmail] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [view, setView] =
    useState<View>("Overview");

  const [phaseFilter, setPhaseFilter] = useState(1);

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [tasks, setTasks] =
    useState<MissionTask[]>([]);

  const [checkins, setCheckins] =
    useState<DailyCheckin[]>([]);

  const [projects, setProjects] =
    useState<PhaseProject[]>([]);

  const [selectedDate, setSelectedDate] =
    useState(MISSION.startDate);

  const [calendarMonth, setCalendarMonth] =
    useState(MISSION.startDate.slice(0, 7));

  const [log, setLog] = useState({
    learning_minutes: 0,
    practical_minutes: 0,
    debugging_minutes: 0,
    documentation_minutes: 0,
    journal: "",
    challenges: "",
  });

  async function fetchWorkspace(id: string) {
    const data = await loadWorkspace(id);

    setTasks(data.tasks);
    setCheckins(data.checkins);
    setProjects(data.projects);
  }

  useEffect(() => {
    async function initialize() {
      try {
        const user = await getCurrentUser();

        const actualToday = todayPK();

        setToday(actualToday);
        setSelectedDate(actualToday);
        setCalendarMonth(actualToday.slice(0, 7));

        setPhaseFilter(
          getCurrentPhase(actualToday)?.id ?? 1
        );

        if (user) {
          setUserId(user.id);
          setUserEmail(user.email ?? "");

          await fetchWorkspace(user.id);
        }
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    void initialize();
  }, []);

  useEffect(() => {
    const existing = checkins.find(
      (item) => item.log_date === selectedDate
    );

    setLog({
      learning_minutes:
        existing?.learning_minutes ?? 0,

      practical_minutes:
        existing?.practical_minutes ?? 0,

      debugging_minutes:
        existing?.debugging_minutes ?? 0,

      documentation_minutes:
        existing?.documentation_minutes ?? 0,

      journal: existing?.journal ?? "",
      challenges: existing?.challenges ?? "",
    });
  }, [selectedDate, checkins]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const user = await signIn(email, password);

      if (!user) {
        throw new Error("Unable to sign in.");
      }

      setUserId(user.id);
      setUserEmail(user.email ?? "");
      setPassword("");

      await fetchWorkspace(user.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setBusy(true);

    try {
      await signOut();

      setUserId(null);
      setUserEmail("");
      setTasks([]);
      setProjects([]);
      setCheckins([]);
      setView("Overview");
      setPassword("");
      setNotice("");
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleRefresh() {
    if (!userId) return;

    setBusy(true);
    setError("");

    try {
      await fetchWorkspace(userId);
      setNotice("Progress synchronized.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function replaceTask(updated: MissionTask) {
    setTasks((previous) =>
      previous.map((task) =>
        task.task_key === updated.task_key
          ? updated
          : task
      )
    );
  }

  async function handleStatus(
    task: MissionTask,
    status: TaskStatus
  ) {
    if (!userId) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const updated = await updateTaskStatus(
        userId,
        task.task_key,
        status
      );

      replaceTask(updated);
      setNotice("Task progress saved.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDetails(
    task: MissionTask,
    notes: string,
    date: string
  ) {
    if (!userId) return;

    setBusy(true);
    setError("");

    try {
      const updated = await updateTaskNotes(
        userId,
        task.task_key,
        notes
      );

      replaceTask(updated);

      if (date !== task.due_date) {
        const rescheduled = await rescheduleTask(
          userId,
          task.task_key,
          date
        );

        replaceTask(rescheduled);
      }

      setNotice("Task details saved.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveLog(event: FormEvent) {
    event.preventDefault();

    if (!userId) return;

    const total =
      log.learning_minutes +
      log.practical_minutes +
      log.debugging_minutes +
      log.documentation_minutes;

    if (total > 1440) {
      setError(
        "Daily study time cannot exceed 24 hours."
      );
      return;
    }

    setBusy(true);
    setError("");

    try {
      const saved = await saveDailyCheckin(userId, {
        ...log,
        log_date: selectedDate,
      });

      setCheckins((previous) => [
        ...previous.filter(
          (item) => item.log_date !== saved.log_date
        ),
        saved,
      ]);

      setNotice("Daily check-in saved.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProject(
    project: PhaseProject
  ) {
    if (!userId) return;

    setBusy(true);
    setError("");

    try {
      const saved = await saveProject(
        userId,
        project
      );

      setProjects((previous) =>
        previous.map((item) =>
          item.phase === saved.phase
            ? saved
            : item
        )
      );

      setNotice("Project progress saved.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const progress = tasks.length
    ? Math.round(
        (completedTasks / tasks.length) * 100
      )
    : 0;

  const daysRemaining = Math.max(
    0,
    Math.round(
      (Date.parse(MISSION.endDate) -
        Date.parse(today)) /
        86400000
    )
  );

  const overdue = tasks.filter(
    (task) =>
      task.due_date < today &&
      task.status !== "completed"
  ).length;

  const totalMinutes = checkins.reduce(
    (total, item) =>
      total +
      item.learning_minutes +
      item.practical_minutes +
      item.debugging_minutes +
      item.documentation_minutes,
    0
  );

  const dailyMinutes =
    log.learning_minutes +
    log.practical_minutes +
    log.debugging_minutes +
    log.documentation_minutes;

  const completedProjects = projects.filter(
    (project) => project.status === "completed"
  ).length;

  const todayTasks = tasks.filter(
    (task) => task.due_date === today
  );

  const visibleTasks = tasks
    .filter(
      (task) =>
        phaseFilter === 0 ||
        task.phase === phaseFilter
    )
    .filter(
      (task) =>
        statusFilter === "all" ||
        task.status === statusFilter
    )
    .sort((a, b) =>
      a.due_date.localeCompare(b.due_date)
    );

  const reviewingTasks = tasks.filter(
    (task) =>
      /review|assessment/i.test(task.title)
  );

  function renderTasks(items: MissionTask[]) {
    if (items.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
          No tasks for this selection.
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {items.map((task) => (
          <TaskCard
            key={task.task_key}
            task={task}
            busy={busy}
            onStatus={handleStatus}
            onDetails={handleDetails}
          />
        ))}
      </div>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0a0f1c] text-white">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />

          <p className="text-sm text-slate-400">
            Loading Mission 2027...
          </p>
        </div>
      </main>
    );
  }

  if (!userId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0a0f1c] p-6 text-white">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold">
              M
            </div>

            <h1 className="text-4xl font-bold tracking-tight">
              Mission 2027
            </h1>

            <p className="mt-3 text-sm text-slate-400">
              Road to Forward Deployed Engineering
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className={panel + " space-y-5"}
          >
            <h2 className="text-xl font-semibold">
              Sign in to your workspace
            </h2>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </p>
            )}

            <label className="block space-y-2">
              <span className="text-sm text-slate-400">
                Email
              </span>

              <input
                type="email"
                required
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="email"
                className={inputStyle}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm text-slate-400">
                Password
              </span>

              <input
                type="password"
                required
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
                className={inputStyle}
              />
            </label>

            <button
              type="submit"
              className={
                primaryButton + " w-full"
              }
            >
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Private workspace · Cloud synchronized
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-slate-100">

      {/* Desktop sidebar */}

      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-800 bg-[#0d1422] p-5 lg:flex">

        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
            M
          </div>

          <div>
            <h1 className="font-bold">
              Mission 2027
            </h1>

            <p className="text-xs text-slate-500">
              FDE Roadmap
            </p>
          </div>
        </div>

        <nav
          aria-label="Main navigation"
          className="space-y-2"
        >
          {NAVIGATION.map((item) => (
            <button
              key={item}
              aria-current={
                view === item ? "page" : undefined
              }
              onClick={() => setView(item)}
              className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                view === item
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          <div className={panel}>
            <p className="text-xs text-slate-400">
              Target deadline
            </p>

            <p className="mt-2 font-semibold">
              30 June 2027
            </p>

            <p className="mt-1 text-xs text-blue-400">
              {daysRemaining} days remaining
            </p>
          </div>

          <p className="truncate text-xs text-slate-500">
            {userEmail}
          </p>

          <button
            onClick={handleLogout}
            disabled={busy}
            className={
              secondaryButton + " w-full"
            }
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}

      <main className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:ml-64 lg:p-10">

        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-blue-400">
              Mission 2027
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              {view}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {formatDate(today)}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleRefresh}
              disabled={busy}
              className={secondaryButton}
            >
              Sync
            </button>

            <button
              onClick={handleLogout}
              disabled={busy}
              className={
                secondaryButton + " lg:hidden"
              }
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Mobile navigation */}

        <nav
          aria-label="Mobile navigation"
          className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden"
        >
          {NAVIGATION.map((item) => (
            <button
              key={item}
              aria-current={
                view === item ? "page" : undefined
              }
              onClick={() => setView(item)}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm ${
                view === item
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-5 flex justify-between rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-400"
          >
            {notice}

            <button onClick={() => setNotice("")}>
              Dismiss
            </button>
          </div>
        )}

        {/* Overview */}

        {view === "Overview" && (
          <div className="space-y-6">

            <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-950 to-[#111827] p-6 sm:p-8">

              <p className="text-sm font-medium text-blue-300">
                {currentPhase
                  ? `Current Phase ${currentPhase.id}`
                  : "Mission roadmap"}
              </p>

              <h2 className="mt-3 text-2xl font-bold sm:text-4xl">
                {currentPhase?.title ??
                  "Forward Deployed Engineering"}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Become an engineer who builds AI
                solutions, not just someone who uses
                AI tools.
              </p>

              <div className="mt-6 max-w-xl">
                <div className="mb-2 flex justify-between text-sm">
                  <span>Overall progress</span>
                  <span>{progress}%</span>
                </div>

                <ProgressBar value={progress} />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">

                <button
                  onClick={() =>
                    setView("AI Check-in")
                  }
                  className={primaryButton}
                >
                  Start AI check-in
                </button>

                <button
                  onClick={() =>
                    setView("Daily Log")
                  }
                  className={secondaryButton}
                >
                  Manual daily log
                </button>

              </div>
            </section>

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

              <StatCard
                label="Days remaining"
                value={daysRemaining}
                description="Until 30 June 2027"
              />

              <StatCard
                label="Tasks completed"
                value={`${completedTasks}/${tasks.length}`}
                description="Roadmap objectives"
              />

              <StatCard
                label="Study hours"
                value={(totalMinutes / 60).toFixed(1)}
                description="Total recorded time"
              />

              <StatCard
                label="Overdue tasks"
                value={overdue}
                description="Incomplete past deadlines"
              />

            </section>

            <div className="grid gap-6 xl:grid-cols-2">

              <section className={panel}>

                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    Today's objectives
                  </h3>

                  <span className="text-sm text-slate-400">
                    {
                      todayTasks.filter(
                        (task) =>
                          task.status === "completed"
                      ).length
                    }
                    /{todayTasks.length}
                  </span>
                </div>

                {renderTasks(todayTasks)}

              </section>

              <section className={panel}>

                <h3 className="mb-5 text-lg font-semibold">
                  Phase progress
                </h3>

                <div className="space-y-5">

                  {PHASES.map((phase) => {
                    const phaseTasks = tasks.filter(
                      (task) =>
                        task.phase === phase.id
                    );

                    const done = phaseTasks.filter(
                      (task) =>
                        task.status === "completed"
                    ).length;

                    const percent = phaseTasks.length
                      ? Math.round(
                          (done /
                            phaseTasks.length) *
                            100
                        )
                      : 0;

                    return (
                      <button
                        key={phase.id}
                        className="block w-full space-y-2 text-left"
                        onClick={() => {
                          setPhaseFilter(phase.id);
                          setStatusFilter("all");
                          setView("Roadmap");
                        }}
                      >
                        <div className="flex justify-between gap-3 text-sm">
                          <span>{phase.title}</span>

                          <span className="text-slate-400">
                            {percent}%
                          </span>
                        </div>

                        <ProgressBar
                          value={percent}
                          color={phase.color}
                        />
                      </button>
                    );
                  })}

                </div>
              </section>

            </div>

            <section className="grid gap-4 sm:grid-cols-2">

              <div className={panel}>

                <p className="text-sm text-slate-400">
                  Career objective
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {MISSION.targetRole}
                </h3>

                <p className="mt-3 text-lg font-semibold text-emerald-400">
                  {MISSION.targetIncome}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Target monthly income
                </p>

              </div>

              <div className={panel}>

                <p className="text-sm text-slate-400">
                  Portfolio projects
                </p>

                <h3 className="mt-2 text-3xl font-bold">
                  {completedProjects}/{projects.length}
                </h3>

                <div className="mt-4">
                  <ProgressBar
                    value={
                      projects.length
                        ? (completedProjects /
                            projects.length) *
                          100
                        : 0
                    }
                  />
                </div>

                <button
                  onClick={() => setView("Projects")}
                  className={secondaryButton + " mt-4"}
                >
                  View projects
                </button>

              </div>

            </section>

            <section className={panel}>

              <h3 className="mb-4 font-semibold">
                Mission rules
              </h3>

              <ul className="space-y-2 text-sm text-slate-400">

                {MISSION_RULES.map((rule) => (
                  <li key={rule}>• {rule}</li>
                ))}

              </ul>

            </section>

          </div>
        )}

        {/* Gemini AI Check-in */}

        {view === "AI Check-in" && (
          <div className="max-w-4xl">
            <AiCheckin
              userId={userId}
              today={today}
              tasks={tasks}
              checkins={checkins}
              projects={projects}
              onSaved={() =>
                fetchWorkspace(userId)
              }
            />
          </div>
        )}

        {/* Roadmap */}

        {view === "Roadmap" && (
          <section className="space-y-5">

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

              {PHASES.map((phase) => (
                <button
                  key={phase.id}
                  onClick={() => {
                    setPhaseFilter(phase.id);
                    setStatusFilter("all");
                  }}
                  className={`${panel} text-left transition ${
                    phaseFilter === phase.id
                      ? "ring-2 ring-blue-500"
                      : "hover:bg-slate-800"
                  }`}
                >
                  <div
                    className="mb-3 h-1 w-10 rounded-full"
                    style={{
                      background: phase.color,
                    }}
                  />

                  <p className="text-xs text-slate-400">
                    Phase {phase.id}
                  </p>

                  <h3 className="mt-1 font-semibold">
                    {phase.title}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {formatDate(phase.startDate)} –{" "}
                    {formatDate(phase.endDate)}
                  </p>
                </button>
              ))}

            </div>

            <div className="flex flex-wrap gap-3">

              <select
                aria-label="Filter by phase"
                value={phaseFilter}
                onChange={(event) =>
                  setPhaseFilter(
                    Number(event.target.value)
                  )
                }
                className={inputStyle + " max-w-xs"}
              >
                <option value={0}>All phases</option>

                {PHASES.map((phase) => (
                  <option
                    key={phase.id}
                    value={phase.id}
                  >
                    {phase.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className={inputStyle + " max-w-xs"}
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">
                  In Progress
                </option>
                <option value="completed">
                  Completed
                </option>
              </select>

            </div>

            <p className="text-sm text-slate-400">
              {visibleTasks.length} objectives
            </p>

            {renderTasks(visibleTasks)}

          </section>
        )}

        {/* Calendar */}

        {view === "Calendar" && (
          <section className={panel}>

            <label className="mb-5 block">

              <span className="mb-2 block text-sm text-slate-400">
                Select month
              </span>

              <input
                type="month"
                min="2026-12"
                max="2027-06"
                value={calendarMonth}
                onChange={(event) =>
                  setCalendarMonth(event.target.value)
                }
                className={inputStyle + " max-w-xs"}
              />

            </label>

            {renderTasks(
              tasks
                .filter((task) =>
                  task.due_date.startsWith(
                    calendarMonth
                  )
                )
                .sort((a, b) =>
                  a.due_date.localeCompare(
                    b.due_date
                  )
                )
            )}

          </section>
        )}

        {/* Manual daily log */}

        {view === "Daily Log" && (
          <form
            onSubmit={handleSaveLog}
            className={
              panel + " max-w-3xl space-y-6"
            }
          >

            <label className="block">

              <span className="mb-2 block text-sm text-slate-400">
                Check-in date
              </span>

              <input
                type="date"
                min={MISSION.startDate}
                max={MISSION.endDate}
                value={selectedDate}
                onChange={(event) =>
                  setSelectedDate(
                    event.target.value
                  )
                }
                required
                className={inputStyle}
              />

            </label>

            <div>

              <div className="mb-3 flex justify-between">

                <h3 className="font-semibold">
                  Daily study time
                </h3>

                <span className="text-blue-400">
                  {dailyMinutes}/180 min
                </span>

              </div>

              <ProgressBar
                value={(dailyMinutes / 180) * 100}
              />

            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              {DAILY_ROUTINE.map(
                (routine, index) => {
                  const fields = [
                    "learning_minutes",
                    "practical_minutes",
                    "debugging_minutes",
                    "documentation_minutes",
                  ] as const;

                  const field = fields[index];

                  return (
                    <div
                      key={routine.name}
                      className="rounded-xl border border-slate-800 p-4"
                    >

                      <label className="block">

                        <span className="mb-2 block text-sm font-medium">
                          {routine.name}
                        </span>

                        <span className="mb-3 block text-xs text-slate-400">
                          Target: {routine.minutes} min
                        </span>

                        <input
                          type="number"
                          min={0}
                          max={1440}
                          step={1}
                          value={log[field]}
                          onChange={(event) =>
                            setLog({
                              ...log,
                              [field]: Math.max(
                                0,
                                Number(
                                  event.target.value
                                )
                              ),
                            })
                          }
                          className={inputStyle}
                        />

                      </label>

                      <button
                        type="button"
                        className={
                          secondaryButton + " mt-3"
                        }
                        onClick={() =>
                          setLog((previous) => ({
                            ...previous,
                            [field]: routine.minutes,
                          }))
                        }
                      >
                        Set target time
                      </button>

                    </div>
                  );
                }
              )}

            </div>

            <label className="block">

              <span className="mb-2 block text-sm">
                What did you learn or build?
              </span>

              <textarea
                rows={5}
                value={log.journal}
                onChange={(event) =>
                  setLog({
                    ...log,
                    journal: event.target.value,
                  })
                }
                placeholder="Document today's work..."
                className={inputStyle}
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm">
                Challenges and blockers
              </span>

              <textarea
                rows={3}
                value={log.challenges}
                onChange={(event) =>
                  setLog({
                    ...log,
                    challenges: event.target.value,
                  })
                }
                placeholder="What needs further practice?"
                className={inputStyle}
              />

            </label>

            <button
              type="submit"
              disabled={busy}
              className={primaryButton}
            >
              Save daily check-in
            </button>

          </form>
        )}

        {/* Practical projects */}

        {view === "Projects" && (
          <div className="grid gap-5 xl:grid-cols-2">

            {projects.map((project) => (
              <ProjectCard
                key={project.phase}
                project={project}
                busy={busy}
                onSave={handleSaveProject}
              />
            ))}

          </div>
        )}

        {/* Weekly review */}

        {view === "Weekly Review" && (
          <section className={panel + " space-y-5"}>

            <div>

              <h3 className="text-xl font-semibold">
                Weekly assessments
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Review your knowledge, practical work,
                documentation and challenges.
              </p>

            </div>

            {renderTasks(reviewingTasks)}

          </section>
        )}

        <footer className="mt-12 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
          Mission 2027 · 20 December 2026 – 30 June
          2027
        </footer>

      </main>

    </div>
  );
}