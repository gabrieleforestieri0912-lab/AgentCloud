"use client";

import { use, useMemo, useState } from "react";
import { TASKS_STORAGE_KEY, listTasks, addTask, moveTask, type TaskStatus } from "@/lib/tasks";
import { opsDict, getOpsLocale } from "@/lib/i18n/operations";
import { useLocalStorageRaw } from "@/hooks/useLocalStorageRaw";

type PageProps = { searchParams: Promise<{ project?: string | string[] }> };

export default function OperationsPage({ searchParams }: PageProps) {
  const { project } = use(searchParams);
  const projectId = (typeof project === "string" && project) || "default";
  // addTask/moveTask notificano la scrittura: la lista si ricalcola da sola.
  const raw = useLocalStorageRaw(TASKS_STORAGE_KEY);
  const tasks = useMemo(() => (raw === null ? [] : listTasks(projectId)), [raw, projectId]);
  const [title, setTitle] = useState("");
  const t = opsDict[getOpsLocale()];
  const COLS: { key: TaskStatus; label: string }[] = [
    { key: "todo", label: t.todo },
    { key: "in_progress", label: t.inProgress },
    { key: "review", label: t.review },
    { key: "done", label: t.done },
  ];

  const onAdd = () => {
    if (!title.trim()) return;
    addTask(projectId, title);
    setTitle("");
  };

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">{t.title}</h1>
      <div className="flex gap-2 mb-6">
        <input className="border rounded p-2 flex-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.placeholder} />
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={onAdd}>{t.add}</button>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {COLS.map((col) => (
          <div key={col.key} className="bg-gray-100 dark:bg-gray-800 rounded p-3">
            <h2 className="font-semibold mb-2">{col.label}</h2>
            <div className="space-y-2">
              {tasks.filter((t) => t.status === col.key).map((t) => (
                <div key={t.id} className="bg-white dark:bg-gray-700 rounded p-2 shadow">
                  <p className="text-sm">{t.title}</p>
                  <div className="flex gap-1 mt-2">
                    {COLS.filter((c) => c.key !== t.status).map((c) => (
                      <button key={c.key} className="text-xs px-2 py-1 border rounded" onClick={() => moveTask(t.id, c.key)}>
                        → {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}