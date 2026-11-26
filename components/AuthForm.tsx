"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? {
            name: String(form.get("name") ?? ""),
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
          }
        : {
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
          };

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f7f7]">
      <div className="flex items-center gap-2 px-6 py-5">
        <Link href="/" className="text-2xl font-bold text-[#404145]">
          fiverr<span className="text-[#1dbf73]">.</span>
        </Link>
        <span className="text-sm text-[#74767e]">Freelance services marketplace</span>
      </div>

      <div className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center">
        <div className="w-full max-w-sm">
          <h1 className="mb-5 text-center text-3xl font-semibold text-[#404145]">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>

          <form
            onSubmit={submit}
            className="space-y-4 rounded-xl border border-[#e4e4e4] bg-white p-6 shadow-sm"
          >
            {isRegister && (
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  minLength={2}
                  autoComplete="name"
                  className="w-full rounded-md border border-[#d5d6d8] px-3 py-2.5 text-sm outline-none focus:border-[#1dbf73] focus:ring-2 focus:ring-[#1dbf73]/20"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-md border border-[#d5d6d8] px-3 py-2.5 text-sm outline-none focus:border-[#1dbf73] focus:ring-2 focus:ring-[#1dbf73]/20"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="w-full rounded-md border border-[#d5d6d8] px-3 py-2.5 text-sm outline-none focus:border-[#1dbf73] focus:ring-2 focus:ring-[#1dbf73]/20"
              />
              {isRegister && (
                <p className="mt-1 text-xs text-[#74767e]">At least 8 characters</p>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1dbf73] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#19a463] disabled:opacity-60"
            >
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#74767e]">
            {isRegister ? "Already have an account? " : "New to fiverr? "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-semibold text-[#1dbf73] hover:underline"
            >
              {isRegister ? "Sign in" : "Join now"}
            </Link>
          </p>

          {!isRegister && (
            <p className="mt-6 rounded-lg border border-[#e4e4e4] bg-white/70 px-4 py-3 text-center text-xs text-[#74767e]">
              Demo: <strong>seller@fiverr.test</strong> or{" "}
              <strong>buyer@fiverr.test</strong> / <strong>password123</strong>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
