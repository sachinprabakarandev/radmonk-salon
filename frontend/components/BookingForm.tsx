"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, Gift, Scissors, ShieldCheck, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { serviceTitle } from "@/lib/service-utils";
import type { RewardSummary, Service, Stylist } from "@/lib/types";

const fallbackServices: Service[] = [
  { serviceName: "Signature Cut" },
  { serviceName: "Color & Gloss" },
  { serviceName: "Scalp Ritual" },
  { serviceName: "Bridal Styling" },
  { serviceName: "Beard Sculpt" }
];
const SELECTED_STYLIST_KEY = "salon.selectedStylistId";
const SELECTED_DATE_KEY = "salon.selectedDate";
const BOOKING_INTENT_STYLIST_KEY = "salon.bookingIntentStylistId";
const DEFAULT_SHIFT_START = "08:00";
const DEFAULT_SHIFT_END = "16:00";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addOneHour(time: string) {
  const [hour = "0", minute = "0"] = time.split(":");
  const date = new Date();
  date.setHours(Number(hour) + 1, Number(minute), 0, 0);

  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function normalizeTime(time: string) {
  const [hour = "0", minute = "0"] = time.split(":");
  return `${String(Number(hour)).padStart(2, "0")}:${String(Number(minute)).padStart(2, "0")}`;
}

function minutesFromStartOfDay(time?: string) {
  const [hour = "0", minute = "0"] = normalizeTime(time || "00:00").split(":");
  return Number(hour) * 60 + Number(minute);
}

function formatSlotLabel(slot: string) {
  return `${slot} - ${addOneHour(slot)}`;
}

function buildHourlySlots(startTime?: string, endTime?: string) {
  const start = normalizeTime(startTime || DEFAULT_SHIFT_START);
  const end = normalizeTime(endTime || DEFAULT_SHIFT_END);
  const startMinutes = minutesFromStartOfDay(start);
  let endMinutes = minutesFromStartOfDay(end);

  if (endMinutes <= startMinutes) {
    endMinutes += 24 * 60;
  }

  const slotCount = Math.max(1, Math.ceil((endMinutes - startMinutes) / 60));

  return Array.from({ length: slotCount }, (_, index) => {
    const totalMinutes = startMinutes + index * 60;
    const hour = Math.floor((totalMinutes % (24 * 60)) / 60);
    const minute = totalMinutes % 60;
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  });
}

function getSlotStartDate(slot: string, selectedDate: string, shiftStart?: string) {
  const slotDate = new Date(`${selectedDate}T${slot}`);
  if (shiftStart && minutesFromStartOfDay(slot) < minutesFromStartOfDay(shiftStart)) {
    slotDate.setDate(slotDate.getDate() + 1);
  }

  return slotDate;
}

export function BookingForm({ stylists, services }: { stylists: Stylist[]; services: Service[] }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [selectedStylistId, setSelectedStylistId] = useState("");
  const [selectedDate, setSelectedDate] = useState(today());
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [rewardCatalog, setRewardCatalog] = useState<RewardSummary[]>([]);
  const [selectedRewardId, setSelectedRewardId] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [confirmationRewardName, setConfirmationRewardName] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showCapsules, setShowCapsules] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const serviceOptions = services.length ? services : fallbackServices;
  const [selectedServiceName, setSelectedServiceName] = useState(() => serviceTitle(serviceOptions[0]));

  const selectedStylist = stylists.find((stylist) => stylist.id === selectedStylistId);
  const shiftStart = selectedStylist?.shiftStart || DEFAULT_SHIFT_START;
  const shiftEnd = selectedStylist?.shiftEnd || DEFAULT_SHIFT_END;
  const displaySlots = selectedStylistId ? buildHourlySlots(shiftStart, shiftEnd) : [];
  const availableSlotSet = new Set(availableSlots.map(normalizeTime));
  const eligibleRewards = rewardCatalog.filter((reward) => reward.eligible);
  const selectedReward = eligibleRewards.find((reward) => reward.rewardId === selectedRewardId);

  useEffect(() => {
    const defaultServiceName = serviceTitle(serviceOptions[0]);
    const serviceStillExists = serviceOptions.some((service) => serviceTitle(service) === selectedServiceName);

    if (!serviceStillExists) {
      setSelectedServiceName(defaultServiceName);
    }
  }, [selectedServiceName, serviceOptions]);

  function isSlotClosedByTime(slot: string) {
    return now >= getSlotStartDate(slot, selectedDate, shiftStart);
  }

  async function fillCustomerFromSession() {
    const user = api.getUserSession();
    setCustomerName(user?.name ?? "");
    setCustomerEmail(user?.email ?? "");

    if (!user?.id) {
      setCustomerPhone("");
      return;
    }

    if (user.phone) {
      setCustomerPhone(user.phone);
      return;
    }

    try {
      const profile = await api.getUserProfile(user.id);
      setCustomerPhone(profile.phone ?? "");
    } catch {
      setCustomerPhone("");
    }
  }

  async function loadRewardSummary() {
    const user = api.getUserSession();
    if (!user?.id) {
      setLoyaltyPoints(0);
      setRewardCatalog([]);
      setSelectedRewardId("");
      return;
    }

    try {
      const summary = await api.getUserRewardSummary(user.id);
      setLoyaltyPoints(summary.loyaltyPoints);
      setRewardCatalog(summary.availableRewards ?? []);
      setSelectedRewardId((current) =>
        summary.availableRewards?.some((reward) => reward.rewardId === current && reward.eligible) ? current : ""
      );
    } catch {
      try {
        setLoyaltyPoints(await api.getUserPoints(user.id));
      } catch {
        setLoyaltyPoints(0);
      }
      setRewardCatalog([]);
      setSelectedRewardId("");
    }
  }

  async function loadSlots(stylistId: string, date: string) {
    if (!stylistId || !date) {
      setAvailableSlots([]);
      setSelectedSlot("");
      return;
    }

    setIsLoadingSlots(true);
    setMessage("Opening time capsules...");

    try {
      const slots = (await api.getAvailableSlots(stylistId, date)).map(normalizeTime);
      const openSlotSet = new Set(slots);

      setAvailableSlots(slots);
      setSelectedSlot((currentSlot) => {
        if (currentSlot && (!openSlotSet.has(currentSlot) || new Date() >= getSlotStartDate(currentSlot, date, shiftStart))) {
          setMessage("Booking Closed. Please choose another available slot.");
          return "";
        }

        setMessage(slots.length ? "" : "No capsules available for this stylist and date.");
        return currentSlot;
      });
    } catch (error) {
      setAvailableSlots([]);
      setSelectedSlot("");
      setMessage(error instanceof Error ? `Slot endpoint responded: ${error.message}` : "Unable to load slots.");
    } finally {
      setIsLoadingSlots(false);
    }
  }

  useEffect(() => {
    void fillCustomerFromSession();
    void loadRewardSummary();

    const storedStylistId = window.localStorage.getItem(SELECTED_STYLIST_KEY);
    const storedDate = window.localStorage.getItem(SELECTED_DATE_KEY) ?? today();
    const intentStylistId = window.localStorage.getItem(BOOKING_INTENT_STYLIST_KEY);
    setSelectedDate(storedDate);
    setShowCapsules(Boolean(storedStylistId && intentStylistId === storedStylistId));

    if (storedStylistId && intentStylistId === storedStylistId) {
      setSelectedStylistId(storedStylistId);
      void loadSlots(storedStylistId, storedDate);
    }

    function handleStylistSelected(event: Event) {
      const detail = (event as CustomEvent<{ stylistId?: string; date?: string }>).detail;
      const stylistId = detail?.stylistId;
      if (!stylistId) return;
      const date = detail?.date ?? today();
      window.localStorage.setItem(BOOKING_INTENT_STYLIST_KEY, stylistId);
      setSelectedStylistId(stylistId);
      setSelectedDate(date);
      setShowCapsules(true);
      void loadSlots(stylistId, date);
    }

    const refreshInterval = window.setInterval(() => {
      setNow(new Date());
      const stylistId = window.localStorage.getItem(SELECTED_STYLIST_KEY) || selectedStylistId;
      const date = window.localStorage.getItem(SELECTED_DATE_KEY) || selectedDate;
      const intentStylistId = window.localStorage.getItem(BOOKING_INTENT_STYLIST_KEY);
      if (stylistId && date && intentStylistId === stylistId) {
        void loadSlots(stylistId, date);
      }
    }, 45_000);

    function handleAuthChange() {
      void fillCustomerFromSession();
      void loadRewardSummary();
    }

    window.addEventListener("salon-auth-change", handleAuthChange);
    window.addEventListener("salon-reward-updated", handleAuthChange);
    window.addEventListener("salon-stylist-selected", handleStylistSelected);
    return () => {
      window.clearInterval(refreshInterval);
      window.removeEventListener("salon-auth-change", handleAuthChange);
      window.removeEventListener("salon-reward-updated", handleAuthChange);
      window.removeEventListener("salon-stylist-selected", handleStylistSelected);
    };
  }, [selectedDate, selectedStylistId]);

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("submitting");
    setMessage("");

    const user = api.getUserSession();
    if (!user?.id) {
      setStatus("error");
      setMessage("Please login before booking.");
      return;
    }

    if (!showCapsules || !selectedStylistId || !selectedDate || !selectedSlot) {
      setStatus("error");
      setMessage("Click a stylist profile, then choose an available slot before booking.");
      return;
    }

    if (!availableSlotSet.has(selectedSlot) || isSlotClosedByTime(selectedSlot)) {
      setSelectedSlot("");
      setStatus("error");
      setMessage("Booking Closed. Please choose another available slot.");
      return;
    }

    const payload = {
      userId: user.id,
      stylistId: selectedStylistId,
      date: selectedDate,
      startTime: selectedSlot,
      endTime: addOneHour(selectedSlot),
      serviceType: selectedServiceName || String(new FormData(form).get("service") ?? "Haircut"),
      rewardId: selectedReward?.rewardId,
      rewardName: selectedReward?.rewardName,
    };

    try {
      console.log("BOOKING PAYLOAD:", payload);

      await api.createBooking(payload);
      const redeemedRewardName = selectedReward?.rewardName ?? "";

      if (selectedReward) {
        try {
          await api.redeemUserReward(user.id, selectedReward.rewardId);
          window.dispatchEvent(new Event("salon-reward-updated"));
          void loadRewardSummary();
        } catch (rewardError) {
          setSelectedSlot("");
          setSelectedRewardId("");
          setConfirmationRewardName("");
          void loadSlots(selectedStylistId, selectedDate);
          window.dispatchEvent(new Event("salon-booking-created"));
          setStatus("success");
          setMessage(
            rewardError instanceof Error
              ? `Booking created, but reward redemption failed: ${rewardError.message}`
              : "Booking created, but reward redemption failed."
          );
          setShowConfirmation(true);
          return;
        }
      }

      setSelectedSlot("");
      setSelectedRewardId("");
      setConfirmationRewardName(redeemedRewardName);
      void loadSlots(selectedStylistId, selectedDate);
      window.dispatchEvent(new Event("salon-booking-created"));
      setShowConfirmation(true);
      setStatus("success");
      setMessage(
        selectedReward
          ? `Your booking request is in and ${selectedReward.rewardName} was redeemed.`
          : "Your booking request is in. We will confirm your appointment shortly."
      );
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? `Booking or reward endpoint responded: ${error.message}`
          : "Booking endpoint is not reachable yet."
      );
    }
  }

  return (
    <motion.form
      onSubmit={submitBooking}
      className="grid gap-4 rounded-[2rem] bg-ink p-5 text-porcelain shadow-soft sm:p-7"
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            <Sparkles size={13} />
            Time Capsule
          </p>
          <h3 className="font-display text-4xl font-semibold">Reserve a chair</h3>
        </div>
        <ShieldCheck className="text-gold" aria-hidden="true" />
      </div>
      <p className="text-sm leading-6 text-porcelain/68">
        Pick a stylist, choose a date, then select an available time capsule!
      </p>

      <div className="grid gap-3 rounded-[1.5rem] border border-white/10 bg-[linear-gradient(135deg,rgba(197,157,95,.22),rgba(142,53,85,.18),rgba(255,255,255,.06))] p-4 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <Scissors className="text-gold" size={18} />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-white/45">Stylist</p>
            <p className="font-semibold">{selectedStylist?.name ?? "Tap a stylist"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <CalendarDays className="text-gold" size={18} />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-white/45">Date</p>
            <p className="font-semibold">{selectedDate}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Clock3 className="text-gold" size={18} />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-white/45">Capsule</p>
            <p className="font-semibold">{selectedSlot ? formatSlotLabel(selectedSlot) : "Select slot"}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <input
          className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none ring-gold/40 placeholder:text-white/45 focus:ring-4"
          name="name"
          onChange={(event) => setCustomerName(event.target.value)}
          placeholder="Full name"
          required
          value={customerName}
        />
        <input
          className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none ring-gold/40 placeholder:text-white/45 focus:ring-4"
          name="phone"
          placeholder="Phone number from your account"
          readOnly
          value={customerPhone}
        />
        <input
          className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none ring-gold/40 placeholder:text-white/45 focus:ring-4"
          name="email"
          onChange={(event) => setCustomerEmail(event.target.value)}
          placeholder="Email"
          required
          type="email"
          value={customerEmail}
        />
        <select
          className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none ring-gold/40 focus:ring-4"
          name="service"
          onChange={(event) => {
            setSelectedServiceName(event.target.value);
          }}
          value={selectedServiceName}
        >
          {serviceOptions.map((service) => {
            const title = serviceTitle(service);

            return (
              <option key={service.id ?? service.serviceId ?? title} value={title} className="text-ink">
                {title}
              </option>
            );
          })}
        </select>
        <select
          className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none ring-gold/40 focus:ring-4"
          name="stylistId"
          onChange={(event) => {
            const stylistId = event.target.value;
            setSelectedStylistId(stylistId);
            setShowCapsules(false);
            window.localStorage.setItem(SELECTED_STYLIST_KEY, stylistId);
            window.localStorage.setItem(SELECTED_DATE_KEY, selectedDate);
            window.localStorage.removeItem(BOOKING_INTENT_STYLIST_KEY);
            setAvailableSlots([]);
            setSelectedSlot("");
          }}
          value={selectedStylistId}
        >
          <option value="" className="text-ink">
            Choose stylist
          </option>
          {stylists.map((stylist) => (
            <option key={stylist.id ?? stylist.name} value={stylist.id} className="text-ink">
              {stylist.name}
            </option>
          ))}
        </select>
        <input
          className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 outline-none ring-gold/40 focus:ring-4"
          name="date"
          onChange={(event) => {
            const date = event.target.value;
            setSelectedDate(date);
            window.localStorage.setItem(SELECTED_DATE_KEY, date);
            if (showCapsules) {
              void loadSlots(selectedStylistId, date);
            }
          }}
          required
          type="date"
          value={selectedDate}
        />
      </div>

      <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Hourly capsules
            </p>
            <p className="mt-1 text-sm text-white/55">
              {selectedStylist
                ? `${selectedStylist.name}'s ${shiftStart} to ${shiftEnd} schedule, split into one-hour sessions.`
                : "Pick a stylist to see their working hours as one-hour sessions."}
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/60">
            {isLoadingSlots ? "Loading" : `${displaySlots.length} slots`}
          </span>
        </div>

        {!showCapsules ? (
          <div className="rounded-[1.25rem] border border-dashed border-white/15 bg-white/[0.04] p-5 text-sm text-white/55">
            Click a stylist profile above to open live booking capsules.
          </div>
        ) : (
        <div className="relative flex gap-3 overflow-x-auto pb-2 before:absolute before:left-5 before:top-4 before:hidden before:h-[calc(100%-2rem)] before:w-px before:bg-white/12 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
          {displaySlots.map((slot) => {
            const isSelected = selectedSlot === slot;
            const isClosedByTime = isSlotClosedByTime(slot);
            const isAvailable = availableSlotSet.has(slot) && !isClosedByTime;
            const isDisabled = !isAvailable || isLoadingSlots;
            const capsuleLabel = isClosedByTime ? "Not available" : isAvailable ? "Available" : "Booking closed";
            const stateClass =
              !isAvailable
                ? "cursor-not-allowed border-white/10 bg-zinc-500/20 text-white/28 grayscale"
                : "border-berry/40 bg-[linear-gradient(135deg,rgba(142,53,85,.28),rgba(197,157,95,.12))] text-porcelain shadow-[0_0_24px_rgba(142,53,85,.18)]";

            return (
              <button
                key={slot}
                className={`group relative min-w-[12rem] overflow-hidden rounded-full border px-4 py-3 text-left text-sm font-semibold transition duration-300 ${
                  isDisabled ? "" : "hover:-translate-y-1 hover:border-gold hover:shadow-[0_0_30px_rgba(197,157,95,.28)]"
                } ${
                  isSelected ? "border-gold bg-gold text-ink shadow-[0_0_34px_rgba(197,157,95,.45)]" : stateClass
                }`}
                disabled={isDisabled}
                onClick={() => setSelectedSlot(slot)}
                type="button"
              >
                <span className="absolute inset-y-1 left-1 w-10 rounded-full bg-white/10 transition group-hover:translate-x-2" />
                <span className="relative flex items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm">{formatSlotLabel(slot)}</span>
                    <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">1 hr session</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.16em] opacity-70">{capsuleLabel}</span>
                </span>
              </button>
            );
          })}
          {!displaySlots.length ? (
            <div className="rounded-[1.25rem] border border-dashed border-white/15 bg-white/[0.04] p-5 text-sm text-white/55">
              Click a stylist profile and choose a date to load live slot capsules.
            </div>
          ) : null}
        </div>
        )}
      </div>

      <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
              <Gift size={18} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Redeem reward</p>
              <p className="mt-1 text-sm text-white/55">
                {loyaltyPoints} loyalty points available.
              </p>
            </div>
          </div>
          <select
            className="h-11 rounded-full border border-white/10 bg-white/10 px-4 text-sm outline-none ring-gold/40 focus:ring-4 md:min-w-64"
            disabled={!eligibleRewards.length || status === "submitting"}
            onChange={(event) => setSelectedRewardId(event.target.value)}
            value={selectedRewardId}
          >
            <option value="" className="text-ink">
              No reward for this booking
            </option>
            {eligibleRewards.map((reward) => (
              <option key={reward.rewardId} value={reward.rewardId} className="text-ink">
                {reward.rewardName} - {reward.pointsRequired} points
              </option>
            ))}
          </select>
        </div>
        {selectedReward ? (
          <p className="mt-3 text-sm leading-6 text-gold">
            {selectedReward.description || `${selectedReward.rewardName} will be redeemed after this booking is created.`}
          </p>
        ) : eligibleRewards.length ? (
          <p className="mt-3 text-sm leading-6 text-white/50">
            Choose a reward only if you want to spend points for this booking.
          </p>
        ) : (
          <p className="mt-3 text-sm leading-6 text-white/50">
            No eligible reward is available right now.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "submitting" || !selectedSlot}
        className="mt-2 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-6 font-semibold text-ink transition hover:bg-porcelain disabled:cursor-wait disabled:opacity-70"
      >
        {status === "submitting" ? "Sending request" : "Confirm appointment"}
        <ArrowRight size={18} />
      </button>
      {message ? (
        <p className={status === "success" ? "text-sm text-gold" : "text-sm text-blush"}>{message}</p>
      ) : null}
      {showConfirmation ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 px-4 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowConfirmation(false)}
        >
          <motion.div
            className="max-w-sm rounded-[2rem] border border-gold/40 bg-porcelain p-7 text-center text-ink shadow-[0_0_70px_rgba(197,157,95,.35)]"
            initial={{ scale: 0.72, rotateX: 35 }}
            animate={{ scale: 1, rotateX: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gold text-ink">
              <CheckCircle2 size={30} />
            </div>
            <h4 className="font-display text-4xl font-semibold">Capsule opened</h4>
            <p className="mt-3 text-sm leading-6 text-ink/62">
              Your booking request has been sent for {selectedStylist?.name ?? "your stylist"}.
            </p>
            {confirmationRewardName ? (
              <p className="mt-2 text-sm font-semibold text-moss">
                Reward selected: {confirmationRewardName}
              </p>
            ) : null}
            <p className="mt-2 text-sm font-semibold text-ink/70">
              {customerPhone || "Phone not available"}
            </p>
            <button
              className="mt-6 h-11 rounded-full bg-ink px-6 text-sm font-semibold text-porcelain transition hover:bg-berry"
              onClick={() => setShowConfirmation(false)}
              type="button"
            >
              Done
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </motion.form>
  );
}
