"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { LockKeyhole, LogIn } from "lucide-react";
import { api } from "@/lib/api";

export function AdminLogin() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setStatus("loading");
    setMessage("Checking admin credentials...");

    try {
      await api.adminLogin({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? "")
      });

      setStatus("success");
      setMessage("Admin login successful.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Admin login failed.");
    }
  }

  return (
    <main className="grid min-h-screen bg-porcelain px-4 py-10 text-ink sm:px-6 lg:grid-cols-[.9fr_1.1fr]">
      <section className="flex flex-col justify-between bg-ink p-8 text-porcelain lg:p-12">
        <a href="/" className="font-display text-3xl font-bold">
          Radmonk Salon
        </a>
        <div className="max-w-xl py-16">
          <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold text-ink">
            <LockKeyhole size={22} />
          </div>
          <h1 className="font-display text-5xl font-semibold leading-none sm:text-7xl">
            Admin login.
          </h1>
          <p className="mt-6 leading-8 text-white/70">
            Sign in with the admin account already stored in MongoDB. No admin registration is available here.
          </p>
        </div>
        <p className="text-sm uppercase tracking-[0.18em] text-white/45">Separate admin access</p>
      </section>

      <section className="flex items-center justify-center py-12 lg:py-0">
        <form onSubmit={submitLogin} className="w-full max-w-md border border-ink/10 bg-white p-6 shadow-soft sm:p-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-berry">Secure access</p>
          <h2 className="font-display text-4xl font-semibold">Sign in as admin</h2>
          <div className="mt-8 grid gap-4">
            <input
              className="h-12 border border-ink/10 bg-porcelain px-4 outline-none ring-berry/20 focus:ring-4"
              name="email"
              placeholder="Admin email"
              type="email"
              required
            />
            <input
              className="h-12 border border-ink/10 bg-porcelain px-4 outline-none ring-berry/20 focus:ring-4"
              name="password"
              placeholder="Admin password"
              type="password"
              required
            />
            <button
              className="inline-flex h-12 items-center justify-center gap-2 bg-ink font-semibold text-porcelain transition hover:bg-berry disabled:cursor-wait disabled:opacity-70"
              disabled={status === "loading"}
              type="submit"
            >
              <LogIn size={17} />
              {status === "loading" ? "Signing in" : "Login"}
            </button>
          </div>
          {message ? (
            <p className={`mt-4 text-sm leading-6 ${status === "success" ? "text-moss" : "text-berry"}`}>
              {message}
            </p>
          ) : null}
        </form>
      </section>
    </main>
  );
}
