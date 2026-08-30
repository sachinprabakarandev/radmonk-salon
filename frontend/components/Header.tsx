"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, CalendarDays, LogIn, LogOut, Star, UserRound } from "lucide-react";
import { api } from "@/lib/api";
import type { UserSession } from "@/lib/types";

const nav = [
  ["Services", "#services"],
  ["Stylists", "#stylists"],
  ["Booking", "#booking"],
  ["About", "#about"]
];

export function Header() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    async function syncUser() {
      const session = api.getUserSession();
      setUser(session);

      if (!session?.id) {
        setLoyaltyPoints(0);
        return;
      }

      try {
        setLoyaltyPoints(await api.getUserPoints(session.id));
      } catch {
        setLoyaltyPoints(0);
      }
    }

    void syncUser();
    window.addEventListener("salon-auth-change", syncUser);
    window.addEventListener("salon-booking-created", syncUser);
    window.addEventListener("salon-reward-updated", syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener("salon-auth-change", syncUser);
      window.removeEventListener("salon-booking-created", syncUser);
      window.removeEventListener("salon-reward-updated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  async function logout() {
    await api.logout();
    setIsProfileOpen(false);
  }

  function openAssistant() {
    window.dispatchEvent(new Event("salon-open-assistant"));
  }

  return (
    <motion.header
      className="fixed left-0 right-0 top-0 z-40 px-4 py-4 sm:px-6"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-3 shadow-soft">
        <a href="#home" className="font-display text-2xl font-bold tracking-normal text-ink">
          Radmonk 
        </a>
        <div className="hidden items-center gap-7 text-sm font-medium text-ink/70 md:flex">
          {nav.map(([label, href]) => (
            <a key={label} href={href} className="transition hover:text-berry">
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            className="hidden h-11 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-sm font-semibold text-ink transition hover:border-berry hover:text-berry sm:inline-flex"
            onClick={openAssistant}
            type="button"
          >
            <Bot size={17} />
            AI Chat
          </button>
          <a
            href="#booking"
            className="hidden h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-porcelain transition hover:bg-berry sm:inline-flex"
          >
            <CalendarDays size={17} />
            Book
          </a>

          <div className="relative">
            {user?.id ? (
              <span className="mr-1 inline-flex h-11 items-center gap-2 rounded-full border border-gold/30 bg-gold/15 px-3 text-sm font-bold text-ink">
                <Star size={15} fill="currentColor" className="text-gold" />
                {loyaltyPoints}
              </span>
            ) : null}
            <button
              aria-label="Open profile menu"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-sm font-semibold text-ink transition hover:border-berry hover:text-berry"
              onClick={() => setIsProfileOpen((current) => !current)}
              type="button"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-porcelain">
                <UserRound size={16} />
              </span>
              <span className="hidden max-w-[8rem] truncate md:inline">
                {user?.name ?? user?.email ?? "Account"}
              </span>
            </button>

            {isProfileOpen ? (
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 text-ink shadow-soft">
                {user ? (
                  <>
                    <div className="px-3 py-3">
                      <p className="truncate text-sm font-bold">{user.name ?? "Salon user"}</p>
                      <p className="mt-1 truncate text-xs text-ink/55">{user.email}</p>
                    </div>
                    <button
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-berry transition hover:bg-cream"
                      onClick={logout}
                      type="button"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <div className="px-3 py-3">
                      <p className="text-sm font-bold">Welcome</p>
                      <p className="mt-1 text-xs text-ink/55">Login or create an account to book faster.</p>
                    </div>
                    <a
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-berry transition hover:bg-cream"
                      href="#booking"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <LogIn size={16} />
                      Login / Register
                    </a>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </nav>
    </motion.header>
  );
}
