"use client";
import { useMemo, useState } from "react";
import { useStudy } from "@/context/StudyContext";
import { formatDate } from "@/lib/utils";
import TaskForm from "@/components/TaskForm";
import TaskCard from "@/components/TaskCard";

export default function TasksPage() {
  const { tasks, addTask, clearAll, loaded } = useStudy();
  const [status, setStatus] = useState("all");
  const [subject, setSubject] = useState("all");
  const [query, setQuery] = useState("");

  const subjects = useMemo(() => [...new Set(tasks.map((t) => t.subject))], [tasks]);
  const grouped = useMemo(() => {
    const list = tasks
      .filter((t) => (status === "all" ? true : status === "done" ? t.done : !t.done))
      .filter((t) => subject === "all" || t.subject === subject)
      .filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => a.date.localeCompare(b.date));
    return list.reduce((acc, t) => ({ ...acc, [t.date]: [...(acc[t.date] || []), t] }), {});
  }, [tasks, status, subject, query]);

  if (!loaded) return <p className="text-slate-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">All tasks</h1>
      <TaskForm onSubmit={addTask} />
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All</option><option value="pending">Pending</option><option value="done">Done</option>
        </select>
        <select className="input w-auto" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="all">All subjects</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {tasks.length > 0 && (
          <button className="btn-ghost ml-auto text-red-700" onClick={() => confirm("Delete every task?") && clearAll()}>Delete all</button>
        )}
      </div>
      {Object.keys(grouped).length === 0 ? (
        <p className="text-slate-500">No tasks match. Add one above or use the AI planner.</p>
      ) : (
        Object.entries(grouped).map(([d, list]) => (
          <section key={d}>
            <h2 className="mb-2 text-sm font-semibold text-leaf">{formatDate(d)}</h2>
            <div className="space-y-2">{list.map((t) => <TaskCard key={t.id} task={t} />)}</div>
          </section>
        ))
      )}
    </div>
  );
}
