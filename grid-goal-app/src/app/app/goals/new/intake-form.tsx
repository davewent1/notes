"use client";

import { useActionState } from "react";
import { createGoal, type IntakeState } from "./actions";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-medium">{label}</span>
      {hint && <span className="text-sm text-slate-500">{hint}</span>}
      {children}
    </label>
  );
}

export function IntakeForm() {
  const [state, action, pending] = useActionState<IntakeState, FormData>(
    createGoal,
    {},
  );
  const f = state.fields ?? {};

  return (
    <form action={action} className="flex flex-col gap-5">
      <Field label="Goal" hint='e.g. "Weigh 170 lb"'>
        <input name="title" required defaultValue={f.title} className={input} />
      </Field>
      <Field label="Metric" hint='What you measure: "lb", "miles", "$ MRR"'>
        <input
          name="target_metric"
          required
          defaultValue={f.target_metric}
          className={input}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start value">
          <input
            name="start_value"
            type="number"
            step="any"
            inputMode="decimal"
            required
            defaultValue={f.start_value}
            className={input}
          />
        </Field>
        <Field label="Target value">
          <input
            name="target_value"
            type="number"
            step="any"
            inputMode="decimal"
            required
            defaultValue={f.target_value}
            className={input}
          />
        </Field>
      </div>
      <Field label="Deadline">
        <input
          name="deadline"
          type="date"
          required
          defaultValue={f.deadline}
          className={input}
        />
      </Field>
      <Field label="Days per week you can work on it">
        <select
          name="days_per_week"
          required
          defaultValue={f.days_per_week ?? "5"}
          className={input}
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Context (optional)"
        hint="Anything that helps: injuries, schedule, what has worked before."
      >
        <textarea
          name="context"
          rows={4}
          defaultValue={f.context}
          className={input}
        />
      </Field>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save goal"}
      </button>
    </form>
  );
}
