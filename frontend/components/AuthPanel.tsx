"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "@/lib/api";

export function AuthPanel() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState("");

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setMessage("Connecting...");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (mode === "register" && password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      if (mode === "login") {
        await api.login({ email, password });
      } else {
        await api.register({
          email,
          password,
          name: String(formData.get("name") ?? ""),
          phone: String(formData.get("phone") ?? "")
        });
      }
      setMessage("Signed in. Your account will stay active until you logout from the profile menu.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    }
  }

  return (
    <div className="rounded-[2rem] border border-ink/10 bg-porcelain p-5 shadow-soft sm:p-7">
      <div className="mb-5 flex rounded-full bg-ink/5 p-1">
        {(["login", "register"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMode(item)}
            className={`h-11 flex-1 rounded-full text-sm font-semibold capitalize transition ${
              mode === item ? "bg-ink text-porcelain" : "text-ink/60"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <form onSubmit={submitAuth} className="grid gap-3">
        {mode === "register" ? (
          <>
            <input className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none ring-berry/20 focus:ring-4" name="name" placeholder="Name" required />
            <input className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none ring-berry/20 focus:ring-4" name="phone" placeholder="Phone" required />
          </>
        ) : null}
        <input className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none ring-berry/20 focus:ring-4" name="email" placeholder="Email" type="email" required />
        <input className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none ring-berry/20 focus:ring-4" name="password" placeholder="Password" type="password" required />
        {mode === "register" ? (
          <input className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none ring-berry/20 focus:ring-4" name="confirmPassword" placeholder="Retype password" type="password" required />
        ) : null}
        <button className="h-12 rounded-full bg-berry font-semibold text-porcelain transition hover:bg-ink" type="submit">
          Continue
        </button>
      </form>
      {message ? <p className="mt-4 text-sm leading-6 text-ink/62">{message}</p> : null}
    </div>
  );
}
