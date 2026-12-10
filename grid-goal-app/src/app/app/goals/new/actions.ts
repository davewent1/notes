"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type IntakeState = {
  error?: string;
  fields?: Record<string, string>;
};

export async function createGoal(
  _prev: IntakeState,
  formData: FormData,
): Promise<IntakeState> {
  const fields = Object.fromEntries(
    [...formData.entries()].map(([k, v]) => [k, String(v).trim()]),
  );
  const fail = (error: string): IntakeState => ({ error, fields });

  const title = fields.title ?? "";
  const targetMetric = fields.target_metric ?? "";
  const startValue = Number(fields.start_value);
  const targetValue = Number(fields.target_value);
  const deadline = fields.deadline ?? "";
  const daysPerWeek = Number(fields.days_per_week);
  const context = fields.context || null;

  if (!title) return fail("Give your goal a title.");
  if (!targetMetric) return fail("Name the metric you will track.");
  if (fields.start_value === "" || !Number.isFinite(startValue))
    return fail("Start value must be a number.");
  if (fields.target_value === "" || !Number.isFinite(targetValue))
    return fail("Target value must be a number.");
  if (startValue === targetValue)
    return fail("Target value should differ from your start value.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return fail("Pick a deadline.");
  const today = new Date().toISOString().slice(0, 10);
  if (deadline <= today) return fail("Deadline must be in the future.");
  if (!Number.isInteger(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7)
    return fail("Days per week must be 1 to 7.");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    title,
    target_metric: targetMetric,
    start_value: startValue,
    target_value: targetValue,
    deadline,
    days_per_week: daysPerWeek,
    context,
  });

  if (error) return fail(error.message);
  redirect("/app");
}
