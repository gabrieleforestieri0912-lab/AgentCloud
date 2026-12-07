import { notifyLocalStore } from "@/lib/local-store";

export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type Task = {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  agentSlug?: string;
  createdAt: string;
  updatedAt: string;
};

export const TASKS_STORAGE_KEY = "agentcloud_tasks_v1";

function readAll(): Task[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function writeAll(tasks: Task[]) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    notifyLocalStore();
  } catch {}
}

export function listTasks(projectId: string): Task[] {
  return readAll().filter((t) => t.projectId === projectId);
}
export function addTask(projectId: string, title: string, agentSlug?: string): Task {
  const now = new Date().toISOString();
  const task: Task = {
    id: (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    projectId,
    title: title.trim().slice(0, 200),
    status: "todo",
    agentSlug,
    createdAt: now,
    updatedAt: now,
  };
  writeAll([...readAll(), task]);
  return task;
}
export function moveTask(id: string, status: TaskStatus): void {
  const tasks = readAll().map((t) => (t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t));
  writeAll(tasks);
}