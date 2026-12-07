"use client";
import Link from "next/link";
import { useStudy } from "@/context/StudyContext";
import { daysBetween, formatDate, todayISO } from "@/lib/utils";
import ProgressBar from "@/components/ProgressBar";
import TaskCard from "@/components/TaskCard";
import ReplanBanner from "@/components/ReplanBanner";

export default function Home() {
  const { tasks, exam, loaded } = useStudy();
  if (!loaded) return <p className="text-slate-500">Loading your plan…</p>;

  if (!tasks.length)
    return (
      <div className="card py-12 text-center">
        <h1 className="text-2xl font-bold">No study plan yet</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-600">Paste your syllabus and exam date. StudySprint will split it into daily tasks.</p>
        <Link href="/planner" className="btn-primary mt-5">Build my plan</Link>
      </div>
    );

  const today = todayISO();
  const doneCount = tasks.filter((t) => t.done).length;
  const percent = Math.round((doneCount / tasks.length) * 100);
  const todays = tasks.filter((t) => t.date === today);
  const upcoming = tasks.filter((t) => t.date > today && !t.done).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const daysLeft = exam.date ? daysBetween(today, exam.date) : null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{exam.name || "Your study plan"}</h1>
        {daysLeft !== null && <p className="text-slate-600">{daysLeft > 0 ? `${daysLeft} days until the exam` : "Exam day. Good luck."}</p>}
      </header>
      <ReplanBanner />
      <div className="card"><ProgressBar value={percent} label={`${doneCount} of ${tasks.length} tasks done`} /></div>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Today</h2>
        {todays.length ? <div className="space-y-2">{todays.map((t) => <TaskCard key={t.id} task={t} />)}</div> : <p className="text-slate-500">Nothing scheduled today.</p>}
      </section>
      {upcoming.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Coming up</h2>
          <ul className="space-y-1 text-sm">{upcoming.map((t) => <li key={t.id}><span className="font-medium text-leaf">{formatDate(t.date)}</span> {t.title}</li>)}</ul>
        </section>
      )}
    </div>
  );
}
