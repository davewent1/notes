"use client";

import { useActionState } from "react";
import { sendMagicLink, type LoginState } from "./actions";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    sendMagicLink,
    { error: initialError },
  );

  if (state.sentTo) {
    return (
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <p className="font-semibold">Check your email</p>
        <p className="mt-1 text-slate-600">
          We sent a login link to {state.sentTo}. Open it on this device.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="email" className="font-medium">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-base"
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Sending..." : "Send magic link"}
      </button>
    </form>
  );
}
