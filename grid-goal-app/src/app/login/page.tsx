import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-6 py-12">
      <h1 className="text-2xl font-bold">Log in</h1>
      <p className="text-slate-600">
        No password. We email you a link that logs you in.
      </p>
      <LoginForm
        initialError={error ? "That link was invalid or expired. Try again." : undefined}
      />
    </main>
  );
}
