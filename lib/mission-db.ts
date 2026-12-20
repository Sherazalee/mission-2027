import { createClient } from "@/lib/supabase/client";
import {
  getRoadmapTasks,
  getRoadmapProjects,
} from "@/lib/roadmap";

export type TaskStatus =
  | "pending"
  | "in_progress"
  | "completed";

export type MissionTask = {
  owner_id: string;
  task_key: string;
  phase: number;
  title: string;
  description: string | null;
  due_date: string;
  status: TaskStatus;
  notes: string | null;
  completed_at: string | null;
  created_at: string | null;
};

export type DailyCheckin = {
  owner_id: string;
  log_date: string;
  learning_minutes: number;
  practical_minutes: number;
  debugging_minutes: number;
  documentation_minutes: number;
  journal: string;
  challenges: string;
};

export type PhaseProject = {
  owner_id: string;
  phase: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  github_url: string | null;
  deployment_url: string | null;
  notes: string | null;
};

type DatabaseClient = ReturnType<typeof createClient>;

// Authentication

export async function getCurrentUser() {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return null;
  }

  return data.user;
}

export async function signIn(
  email: string,
  password: string
) {
  const supabase = createClient();

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) throw error;

  return data.user;
}

export async function signOut() {
  const supabase = createClient();

  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

// Initialize missing roadmap records without
// overwriting existing progress.

async function initializeRoadmap(
  supabase: DatabaseClient,
  userId: string
) {
  const { data: existingTasks, error: taskError } =
    await supabase
      .from("mission_tasks")
      .select("task_key")
      .eq("owner_id", userId);

  if (taskError) throw taskError;

  const existingKeys = new Set(
    (existingTasks ?? []).map((task) => task.task_key)
  );

  const missingTasks = getRoadmapTasks()
    .filter((task) => !existingKeys.has(task.task_key))
    .map((task) => ({
      ...task,
      owner_id: userId,
    }));

  if (missingTasks.length > 0) {
    const { error } = await supabase
      .from("mission_tasks")
      .upsert(missingTasks, {
        onConflict: "owner_id,task_key",
        ignoreDuplicates: true,
      });

    if (error) throw error;
  }

  const { data: existingProjects, error: projectError } =
    await supabase
      .from("phase_projects")
      .select("phase")
      .eq("owner_id", userId);

  if (projectError) throw projectError;

  const existingPhases = new Set(
    (existingProjects ?? []).map(
      (project) => project.phase
    )
  );

  const missingProjects = getRoadmapProjects()
    .filter(
      (project) => !existingPhases.has(project.phase)
    )
    .map((project) => ({
      ...project,
      owner_id: userId,
    }));

  if (missingProjects.length > 0) {
    const { error } = await supabase
      .from("phase_projects")
      .upsert(missingProjects, {
        onConflict: "owner_id,phase",
        ignoreDuplicates: true,
      });

    if (error) throw error;
  }
}

// Retrieve complete dashboard data.

export async function loadWorkspace(userId: string) {
  const supabase = createClient();

  await initializeRoadmap(supabase, userId);

  const [
    tasksResult,
    checkinsResult,
    projectsResult,
  ] = await Promise.all([
    supabase
      .from("mission_tasks")
      .select("*")
      .eq("owner_id", userId)
      .order("due_date", { ascending: true }),

    supabase
      .from("daily_checkins")
      .select("*")
      .eq("owner_id", userId)
      .order("log_date", { ascending: false }),

    supabase
      .from("phase_projects")
      .select("*")
      .eq("owner_id", userId)
      .order("phase", { ascending: true }),
  ]);

  if (tasksResult.error) throw tasksResult.error;
  if (checkinsResult.error) throw checkinsResult.error;
  if (projectsResult.error) throw projectsResult.error;

  return {
    tasks: (tasksResult.data ?? []) as MissionTask[],
    checkins: (checkinsResult.data ?? []) as DailyCheckin[],
    projects: (projectsResult.data ?? []) as PhaseProject[],
  };
}

// Update task status.

export async function updateTaskStatus(
  userId: string,
  taskKey: string,
  status: TaskStatus
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("mission_tasks")
    .update({
      status,
      completed_at:
        status === "completed"
          ? new Date().toISOString()
          : null,
    })
    .eq("owner_id", userId)
    .eq("task_key", taskKey)
    .select()
    .single();

  if (error) throw error;

  return data as MissionTask;
}

// Save task notes.

export async function updateTaskNotes(
  userId: string,
  taskKey: string,
  notes: string
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("mission_tasks")
    .update({ notes })
    .eq("owner_id", userId)
    .eq("task_key", taskKey)
    .select()
    .single();

  if (error) throw error;

  return data as MissionTask;
}

// Reschedule an unfinished task.

export async function rescheduleTask(
  userId: string,
  taskKey: string,
  dueDate: string
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("mission_tasks")
    .update({ due_date: dueDate })
    .eq("owner_id", userId)
    .eq("task_key", taskKey)
    .select()
    .single();

  if (error) throw error;

  return data as MissionTask;
}

// Save study hours and journal.

export async function saveDailyCheckin(
  userId: string,
  checkin: Omit<DailyCheckin, "owner_id">
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("daily_checkins")
    .upsert(
      {
        ...checkin,
        owner_id: userId,
      },
      {
        onConflict: "owner_id,log_date",
      }
    )
    .select()
    .single();

  if (error) throw error;

  return data as DailyCheckin;
}

// Save practical project progress.

export async function saveProject(
  userId: string,
  project: Omit<PhaseProject, "owner_id">
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("phase_projects")
    .upsert(
      {
        ...project,
        owner_id: userId,
      },
      {
        onConflict: "owner_id,phase",
      }
    )
    .select()
    .single();

  if (error) throw error;

  return data as PhaseProject;
}