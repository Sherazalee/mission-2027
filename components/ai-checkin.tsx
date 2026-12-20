"use client";

import { useState, type FormEvent } from "react";

import { MISSION } from "@/lib/roadmap";

import {
  updateTaskStatus,
  saveDailyCheckin,
  saveProject,
  type MissionTask,
  type DailyCheckin,
  type PhaseProject,
} from "@/lib/mission-db";

type MinuteField =
  | "learning_minutes"
  | "practical_minutes"
  | "debugging_minutes"
  | "documentation_minutes";

type SuggestionStatus =
  | "in_progress"
  | "completed";

type Proposal = {
  summary: string;
  challenges: string;
  minutes: Record<MinuteField, number | null>;
  tasks: {
    task_key: string;
    status: SuggestionStatus;
    evidence: string;
  }[];
  projects: {
    phase: number;
    status: SuggestionStatus;
    evidence: string;
  }[];
};

type Props = {
  userId: string;
  today: string;
  tasks: MissionTask[];
  checkins: DailyCheckin[];
  projects: PhaseProject[];
  onSaved: () => void | Promise<void>;
};

const MINUTE_FIELDS: {
  key: MinuteField;
  label: string;
}[] = [
  { key: "learning_minutes", label: "Learning" },
  {
    key: "practical_minutes",
    label: "Implementation",
  },
  { key: "debugging_minutes", label: "Debugging" },
  {
    key: "documentation_minutes",
    label: "Documentation",
  },
];

const inputStyle =
  "w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-slate-100";

const buttonStyle =
  "rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50";

const panel =
  "rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-6";

function appendUnique(
  original: string,
  addition: string
) {
  const clean = addition.trim();

  if (!clean || original.includes(clean)) {
    return original;
  }

  return [original.trim(), clean]
    .filter(Boolean)
    .join("\n\n");
}

function errorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    return String(error.message);
  }

  return "Something went wrong.";
}

export default function AiCheckin({
  userId,
  today,
  tasks,
  checkins,
  projects,
  onSaved,
}: Props) {
  const [date, setDate] = useState(today);
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);

  const [proposal, setProposal] =
    useState<Proposal | null>(null);

  const [selectedTasks, setSelectedTasks] =
    useState<string[]>([]);

  const [selectedProjects, setSelectedProjects] =
    useState<number[]>([]);

  const [includeDailyLog, setIncludeDailyLog] =
    useState(true);

  const [summary, setSummary] = useState("");
  const [challenges, setChallenges] = useState("");

  const [minutes, setMinutes] = useState({
    learning_minutes: "",
    practical_minutes: "",
    debugging_minutes: "",
    documentation_minutes: "",
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function analyze(event: FormEvent) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");
    setProposal(null);

    try {
      const response = await fetch("/api/ai-checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          allowExternalProcessing: consent,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Analysis failed."
        );
      }

      const data = result as Proposal;

      const matchingTasks = data.tasks.filter(
        (suggestion) => {
          const task = tasks.find(
            (item) =>
              item.task_key === suggestion.task_key
          );

          return (
            task &&
            task.status !== "completed" &&
            task.status !== suggestion.status
          );
        }
      );

      const matchingProjects = data.projects.filter(
        (suggestion) => {
          const project = projects.find(
            (item) => item.phase === suggestion.phase
          );

          return (
            project &&
            project.status !== "completed" &&
            project.status !== suggestion.status
          );
        }
      );

      const cleanTasks = Array.from(
        new Map(
          matchingTasks.map((item) => [
            item.task_key,
            item,
          ])
        ).values()
      );

      const cleanProjects = Array.from(
        new Map(
          matchingProjects.map((item) => [
            item.phase,
            item,
          ])
        ).values()
      );

      setProposal({
        ...data,
        tasks: cleanTasks,
        projects: cleanProjects,
      });

      setSelectedTasks(
        cleanTasks.map((item) => item.task_key)
      );

      setSelectedProjects(
        cleanProjects.map((item) => item.phase)
      );

      setSummary(data.summary);
      setChallenges(data.challenges);

      const existing = checkins.find(
        (item) => item.log_date === date
      );

      function minuteValue(field: MinuteField) {
        const value =
          data.minutes[field] ?? existing?.[field];

        return value == null ? "" : String(value);
      }

      setMinutes({
        learning_minutes: minuteValue(
          "learning_minutes"
        ),
        practical_minutes: minuteValue(
          "practical_minutes"
        ),
        debugging_minutes: minuteValue(
          "debugging_minutes"
        ),
        documentation_minutes: minuteValue(
          "documentation_minutes"
        ),
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function approve(event: FormEvent) {
    event.preventDefault();

    if (!proposal) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const existing = checkins.find(
        (item) => item.log_date === date
      );

      function getMinutes(field: MinuteField) {
        if (minutes[field].trim() === "") {
          return existing?.[field] ?? 0;
        }

        const value = Number(minutes[field]);

        if (
          !Number.isInteger(value) ||
          value < 0 ||
          value > 1440
        ) {
          throw new Error("Invalid study duration.");
        }

        return value;
      }

      const dailyMinutes = {
        learning_minutes: getMinutes(
          "learning_minutes"
        ),
        practical_minutes: getMinutes(
          "practical_minutes"
        ),
        debugging_minutes: getMinutes(
          "debugging_minutes"
        ),
        documentation_minutes: getMinutes(
          "documentation_minutes"
        ),
      };

      if (
        includeDailyLog &&
        Object.values(dailyMinutes).reduce(
          (total, value) => total + value,
          0
        ) > 1440
      ) {
        throw new Error(
          "Daily study time cannot exceed 24 hours."
        );
      }

      // Apply approved task changes.

      for (const suggestion of proposal.tasks) {
        if (
          !selectedTasks.includes(
            suggestion.task_key
          )
        ) {
          continue;
        }

        const task = tasks.find(
          (item) =>
            item.task_key === suggestion.task_key
        );

        if (!task || task.status === "completed") {
          continue;
        }

        await updateTaskStatus(
          userId,
          suggestion.task_key,
          suggestion.status
        );
      }

      // Apply approved project changes.

      for (const suggestion of proposal.projects) {
        if (
          !selectedProjects.includes(
            suggestion.phase
          )
        ) {
          continue;
        }

        const project = projects.find(
          (item) =>
            item.phase === suggestion.phase
        );

        if (
          !project ||
          project.status === "completed"
        ) {
          continue;
        }

        await saveProject(userId, {
          ...project,
          status: suggestion.status,
        });
      }

      // Save approved study hours and notes.
      // Existing journal entries are preserved.

      if (includeDailyLog) {
        await saveDailyCheckin(userId, {
          log_date: date,
          ...dailyMinutes,
          journal: appendUnique(
            existing?.journal ?? "",
            summary
          ),
          challenges: appendUnique(
            existing?.challenges ?? "",
            challenges
          ),
        });
      }

      await onSaved();

      setSuccess(
        "Your approved progress has been saved."
      );

      setProposal(null);
      setText("");
      setConsent(false);
    } catch (err) {
      setError(
        errorMessage(err) +
          " Some updates may already be saved. Sync your dashboard before retrying."
      );
    } finally {
      setSaving(false);
    }
  }

  function toggleTask(key: string) {
    setSelectedTasks((previous) =>
      previous.includes(key)
        ? previous.filter((item) => item !== key)
        : [...previous, key]
    );
  }

  function toggleProject(phase: number) {
    setSelectedProjects((previous) =>
      previous.includes(phase)
        ? previous.filter((item) => item !== phase)
        : [...previous, phase]
    );
  }

  return (
    <section className={panel + " space-y-6"}>
      <div>
        <p className="text-sm font-medium text-blue-400">
          Gemini Assistant
        </p>

        <h2 className="mt-2 text-2xl font-bold">
          What did you accomplish today?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Describe your learning and practical work.
          The assistant will match your update to your
          roadmap.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {success}
        </div>
      )}

      <form
        onSubmit={analyze}
        className="space-y-4"
      >
        <label className="block">
          <span className="mb-2 block text-sm font-medium">
            Activity date
          </span>

          <input
            type="date"
            required
            min={MISSION.startDate}
            max={MISSION.endDate}
            value={date}
            disabled={loading || saving}
            onChange={(event) => {
              setDate(event.target.value);
              setProposal(null);
            }}
            className={inputStyle}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium">
            Learning summary
          </span>

          <textarea
            value={text}
            required
            minLength={10}
            maxLength={3500}
            disabled={loading || saving}
            onChange={(event) => {
              setText(event.target.value);
              setProposal(null);
            }}
            rows={6}
            placeholder="I studied n8n triggers for 45 minutes and successfully built a scheduled workflow..."
            className={inputStyle}
          />
        </label>

        <label className="flex items-start gap-3 text-sm text-slate-400">
          <input
            type="checkbox"
            checked={consent}
            disabled={loading || saving}
            onChange={(event) =>
              setConsent(event.target.checked)
            }
            className="mt-1 h-5 w-5 shrink-0"
          />

          <span>
            This is a non-confidential learning summary.
            I understand that it will be processed by
            Google Gemini.
          </span>
        </label>

        <button
          type="submit"
          disabled={
            !consent ||
            text.trim().length < 10 ||
            loading ||
            saving
          }
          className={buttonStyle}
        >
          {loading
            ? "Analyzing your update..."
            : "Analyze my progress"}
        </button>
      </form>

      {proposal && (
        <form
          onSubmit={approve}
          className="space-y-6 border-t border-slate-800 pt-6"
        >
          <h3 className="text-xl font-semibold">
            Review suggested updates
          </h3>

          <p className="text-sm text-slate-400">
            Only checked items will be updated.
            Nothing has been saved yet.
          </p>

          <div className="space-y-3">
            <h4 className="font-semibold">
              Roadmap objectives
            </h4>

            {proposal.tasks.length === 0 && (
              <p className="text-sm text-slate-400">
                No new task changes identified.
              </p>
            )}

            {proposal.tasks.map((suggestion) => {
              const task = tasks.find(
                (item) =>
                  item.task_key ===
                  suggestion.task_key
              );

              return (
                <label
                  key={suggestion.task_key}
                  className="flex items-start gap-3 rounded-xl border border-slate-800 p-4"
                >
                  <input
                    type="checkbox"
                    checked={selectedTasks.includes(
                      suggestion.task_key
                    )}
                    onChange={() =>
                      toggleTask(suggestion.task_key)
                    }
                    className="mt-1 h-5 w-5"
                  />

                  <div>
                    <p className="font-medium">
                      {task?.title}
                    </p>

                    <p className="mt-1 text-sm text-emerald-400">
                      {suggestion.status === "completed"
                        ? "Mark completed"
                        : "Mark in progress"}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Evidence: {suggestion.evidence}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          {proposal.projects.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold">
                Project updates
              </h4>

              {proposal.projects.map((suggestion) => (
                <label
                  key={suggestion.phase}
                  className="flex items-start gap-3 rounded-xl border border-slate-800 p-4"
                >
                  <input
                    type="checkbox"
                    checked={selectedProjects.includes(
                      suggestion.phase
                    )}
                    onChange={() =>
                      toggleProject(suggestion.phase)
                    }
                    className="mt-1 h-5 w-5"
                  />

                  <div>
                    <p className="font-medium">
                      {
                        projects.find(
                          (item) =>
                            item.phase ===
                            suggestion.phase
                        )?.title
                      }
                    </p>

                    <p className="mt-1 text-sm text-emerald-400">
                      {suggestion.status === "completed"
                        ? "Mark completed"
                        : "Mark in progress"}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {suggestion.evidence}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}

          <label className="flex items-center gap-3 font-medium">
            <input
              type="checkbox"
              checked={includeDailyLog}
              onChange={(event) =>
                setIncludeDailyLog(
                  event.target.checked
                )
              }
              className="h-5 w-5"
            />
            Update daily study log
          </label>

          {includeDailyLog && (
            <div className="space-y-4">
              <p className="text-sm text-slate-400">
                Confirm the total minutes for the selected
                day, not additional session minutes.
                Blank fields preserve existing values.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                {MINUTE_FIELDS.map((field) => (
                  <label key={field.key}>
                    <span className="mb-2 block text-sm">
                      {field.label} (minutes)
                    </span>

                    <input
                      type="number"
                      min={0}
                      max={1440}
                      step={1}
                      value={minutes[field.key]}
                      placeholder="Not reported"
                      onChange={(event) =>
                        setMinutes({
                          ...minutes,
                          [field.key]:
                            event.target.value,
                        })
                      }
                      className={inputStyle}
                    />
                  </label>
                ))}
              </div>

              <label className="block">
                <span className="mb-2 block text-sm">
                  Learning journal entry
                </span>

                <textarea
                  value={summary}
                  onChange={(event) =>
                    setSummary(event.target.value)
                  }
                  rows={4}
                  className={inputStyle}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm">
                  Challenges and blockers
                </span>

                <textarea
                  value={challenges}
                  onChange={(event) =>
                    setChallenges(event.target.value)
                  }
                  rows={3}
                  className={inputStyle}
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className={buttonStyle}
            >
              {saving
                ? "Saving progress..."
                : "Approve and save"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => setProposal(null)}
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm"
            >
              Discard suggestions
            </button>
          </div>
        </form>
      )}
    </section>
  );
}