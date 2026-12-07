import PlanGenerator from "@/components/PlanGenerator";

export default function PlannerPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">AI planner</h1>
      <p className="text-slate-600">Add your syllabus and exam date. Review the plan before saving it.</p>
      <PlanGenerator />
    </div>
  );
}
