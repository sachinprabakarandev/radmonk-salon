"use client";

import { useEffect, useState } from "react";
import { AuthPanel } from "@/components/AuthPanel";
import { BookingForm } from "@/components/BookingForm";
import { UserDashboard } from "@/components/UserDashboard";
import { api } from "@/lib/api";
import type { Service, Stylist, UserSession } from "@/lib/types";

export function BookingSection({ stylists, services }: { stylists: Stylist[]; services: Service[] }) {
  const [user, setUser] = useState<UserSession | null>(null);

  useEffect(() => {
    function syncUser() {
      setUser(api.getUserSession());
    }

    syncUser();
    window.addEventListener("salon-auth-change", syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener("salon-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const isLoggedIn = Boolean(user?.id);

  return (
  <div
    className={`mx-auto grid max-w-7xl gap-8 transition-[grid-template-columns] duration-500 lg:items-start ${
      isLoggedIn ? "lg:grid-cols-1" : "lg:grid-cols-[.72fr_1fr]"
    }`}
  >
    <div
      className={`transition-all duration-500 ease-out ${
        isLoggedIn ? "max-w-3xl" : ""
      }`}
    >
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-berry">
        Booking
      </p>

      <h2 className="font-display text-5xl font-semibold leading-none sm:text-7xl">
        Premium Salon Booking Starts Here
      </h2>

      {!isLoggedIn ? (
        <div className="mt-8 max-w-md overflow-hidden transition-all duration-500 ease-out">
          <AuthPanel />
        </div>
      ) : null}
    </div>

    {isLoggedIn ? (
      <div className="grid gap-6 transition-all duration-500 ease-out">
        <BookingForm stylists={stylists} services={services} />
        <UserDashboard stylists={stylists} />
      </div>
    ) : (
      <div className="rounded-3xl border border-ink/10 bg-gradient-to-br from-white to-porcelain p-8 shadow-soft">
        <span className="inline-flex rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold">
          Member Benefits
        </span>

        <h3 className="mt-4 font-display text-4xl font-semibold">
          Radmonk Rewards Club
        </h3>

        <p className="mt-3 text-ink/60">
          Join our loyalty ecosystem and enjoy exclusive rewards, premium salon
          experiences and personalized benefits.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <h4 className="font-semibold text-ink">🎁 Loyalty Rewards</h4>
            <p className="mt-1 text-sm text-ink/60">
              Earn points with every appointment and redeem exclusive salon
              rewards.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-ink">✨ Premium Experience</h4>
            <p className="mt-1 text-sm text-ink/60">
              Enjoy professional services from experienced stylists tailored to
              your preferences.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-ink">⚡ Easy Booking</h4>
            <p className="mt-1 text-sm text-ink/60">
              Instant confirmations, appointment management and seamless
              rescheduling.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-porcelain p-4 text-center">
            <p className="text-2xl font-bold">50+</p>
            <p className="text-xs text-ink/60">Members</p>
          </div>

          <div className="rounded-xl bg-porcelain p-4 text-center">
            <p className="text-2xl font-bold">100+</p>
            <p className="text-xs text-ink/60">Bookings</p>
          </div>

          <div className="rounded-xl bg-porcelain p-4 text-center">
            <p className="text-2xl font-bold">4.9★</p>
            <p className="text-xs text-ink/60">Rating</p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-ink px-5 py-4 text-porcelain">
          <p className="text-xs uppercase tracking-[0.2em] text-gold">
            Welcome Bonus
          </p>

          <p className="mt-2 text-2xl font-semibold">
            50 Loyalty Points
          </p>

          <p className="mt-1 text-sm text-white/70">
            Every new member starts with reward points ready to use.
          </p>
        </div>

        <p className="mt-6 text-sm text-ink/50">
          Create your account today and start earning rewards from your very
          first appointment.
        </p>
      </div>
    )}
  </div>
);
}