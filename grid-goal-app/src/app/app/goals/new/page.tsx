import { IntakeForm } from "./intake-form";

export default function NewGoalPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Your goal</h1>
      <p className="text-slate-600">
        One concrete goal with a number and a date.
      </p>
      <IntakeForm />
    </div>
  );
}
