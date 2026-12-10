import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/app");

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Grid Goal</h1>
      <p className="text-lg text-slate-600">
        Turn one big goal into 8 pillars and 64 actions, then check in daily in
        under 30 seconds.
      </p>
      <Link
        href="/login"
        className="rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white"
      >
        Get started
      </Link>
    </main>
  );
}
