import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <>
      <header className="flex items-center justify-between py-4">
        <Link href="/app" className="text-lg font-bold">
          Grid Goal
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" className="text-sm text-slate-500">
            Log out
          </button>
        </form>
      </header>
      <main>{children}</main>
    </>
  );
}
