import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Goal } from "@/lib/types";

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function daysLeft(iso: string) {
  const ms = new Date(`${iso}T00:00:00`).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

export default async function AppHome() {
  const supabase = await createClient();
  const { data: goals, error } = await supabase
    .from("goals")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Goal[]>();

  if (error) {
    return <p className="text-red-600">Could not load goals: {error.message}</p>;
  }

  if (!goals?.length) {
    return (
      <div className="flex flex-col gap-4 py-8">
        <h1 className="text-2xl font-bold">Set your goal</h1>
        <p className="text-slate-600">
          Start with one concrete, dated goal: a race, a weight target, a
          certification.
        </p>
        <Link
          href="/app/goals/new"
          className="rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white"
        >
          Create a goal
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {goals.map((g) => (
        <article key={g.id} className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {g.status}
          </p>
          <h2 className="mt-1 text-xl font-bold">{g.title}</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Start</dt>
              <dd className="text-lg font-semibold">
                {g.start_value} {g.target_metric}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Target</dt>
              <dd className="text-lg font-semibold">
                {g.target_value} {g.target_metric}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Deadline</dt>
              <dd className="font-semibold">{formatDate(g.deadline)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Days left</dt>
              <dd className="font-semibold">{daysLeft(g.deadline)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Days per week</dt>
              <dd className="font-semibold">{g.days_per_week}</dd>
            </div>
          </dl>
          {g.context && (
            <p className="mt-4 whitespace-pre-wrap text-sm text-slate-600">
              {g.context}
            </p>
          )}
        </article>
      ))}
      <Link href="/app/goals/new" className="py-2 text-center text-sm text-slate-500">
        + Add another goal
      </Link>
    </div>
  );
}
