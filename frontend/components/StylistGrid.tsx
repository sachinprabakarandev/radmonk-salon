"use client";

import Image from "next/image";
import type { StaticImageData } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, MessageSquareText, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import { AutoScrollRail } from "@/components/AutoScrollRail";
import { sampleStylists } from "@/lib/api";
import type { Stylist, StylistFeedback } from "@/lib/types";
import stylistPhoto1 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.05.31 AM.jpeg";
import stylistPhoto2 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.05.31 AM (1).jpeg";
import stylistPhoto3 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.05.31 AM (2).jpeg";
import stylistPhoto4 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.09.30 AM.jpeg";
import stylistPhoto5 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.11.35 AM.jpeg";
import stylistPhoto6 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.13.38 AM.jpeg";
import stylistPhoto7 from "@/stylist_images/Stylists/WhatsApp Image 2026-06-16 at 1.19.35 AM.jpeg";

const stylistPhotos: StaticImageData[] = [
  stylistPhoto1,
  stylistPhoto2,
  stylistPhoto7,
  stylistPhoto4,
  stylistPhoto5,
  stylistPhoto6,
  stylistPhoto3
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function StylistGrid({ stylists }: { stylists: Stylist[] }) {
  console.log("Stylists received:", stylists.length);
  const [activeStylist, setActiveStylist] = useState<Stylist | null>(null);

  function selectStylist(stylistId?: string) {
    if (!stylistId) return;

    const selectedDate = today();
    window.localStorage.setItem("salon.selectedStylistId", stylistId);
    window.localStorage.setItem("salon.selectedDate", selectedDate);
    window.localStorage.setItem("salon.bookingIntentStylistId", stylistId);
    window.dispatchEvent(new CustomEvent("salon-stylist-selected", { detail: { stylistId, date: selectedDate } }));
    window.history.replaceState(null, "", "#booking");
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <AutoScrollRail
        className="-mx-4 overflow-x-auto px-4 pb-4 [scrollbar-width:thin]"
        speed={84}
        trackClassName="flex w-max snap-x gap-5"
      >
          {stylists.map((stylist, index) => (
            <article
              key={stylist.id ?? stylist.name}
              className="group w-[82vw] max-w-[23rem] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[2rem] bg-white shadow-soft md:w-[22rem]"
              onClick={() => setActiveStylist(stylist)}
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={stylistPhotos[index] ?? stylist.image ?? sampleStylists[index % sampleStylists.length].image!}
                  alt={`${stylist.name} stylist portrait`}
                  fill
                  sizes="(min-width: 768px) 22rem, 82vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full bg-white/85 px-4 py-3 backdrop-blur">
                  <span className="text-sm font-semibold">{stylist.status ?? "Available"}</span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-berry">
                    <Star size={15} fill="currentColor" />
                    {stylist.rating ?? 4.8}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-display text-4xl font-semibold">{stylist.name}</h3>
                <p className="mt-2 text-ink/58">{stylist.specialty ?? stylist.gender ?? "Signature salon specialist"}</p>
                <p className="mt-5 text-sm font-semibold uppercase tracking-[0.14em] text-moss">
                  {stylist.shiftStart ?? "10:00"} - {stylist.shiftEnd ?? "18:00"}
                </p>
              </div>
            </article>
          ))}
      </AutoScrollRail>

      <AnimatePresence>
        {activeStylist ? (
          <StylistFeedbackDialog
            onBook={() => {
              selectStylist(activeStylist.id);
              setActiveStylist(null);
            }}
            onClose={() => setActiveStylist(null)}
            stylist={activeStylist}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}

function recentFeedbacks(feedbacks?: StylistFeedback[]) {
  return [...(feedbacks ?? [])]
    .sort((first, second) => {
      const firstTime = first.createdAt ? new Date(first.createdAt).getTime() : 0;
      const secondTime = second.createdAt ? new Date(second.createdAt).getTime() : 0;
      return secondTime - firstTime;
    })
    .slice(0, 5);
}

function formatFeedbackDate(value?: string) {
  if (!value) return "Recent";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recent";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function StylistFeedbackDialog({
  onBook,
  onClose,
  stylist
}: {
  onBook: () => void;
  onClose: () => void;
  stylist: Stylist;
}) {
  const feedbacks = useMemo(() => recentFeedbacks(stylist.feedbacks), [stylist.feedbacks]);

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 px-4 pb-4 backdrop-blur-sm sm:items-center sm:pb-0"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-lg overflow-hidden rounded-[1.75rem] bg-white shadow-soft"
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        onClick={(event) => event.stopPropagation()}
        transition={{ duration: 0.24, ease: "easeOut" }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-berry">Recent feedback</p>
            <h3 className="mt-2 font-display text-4xl font-semibold">{stylist.name}</h3>
          </div>
          <button
            aria-label="Close feedback"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-porcelain text-ink transition hover:bg-ink hover:text-porcelain"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[22rem] overflow-y-auto p-5">
          {feedbacks.length ? (
            <div className="grid gap-3">
              {feedbacks.map((feedback, index) => (
                <div key={feedback.id ?? feedback.bookingId ?? `${stylist.id}-feedback-${index}`} className="rounded-2xl bg-porcelain p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-berry">
                      <Star size={14} fill="currentColor" />
                      {feedback.rating ?? "New"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink/45">
                      <CalendarDays size={13} />
                      {formatFeedbackDate(feedback.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-ink/68">{feedback.comment || "The customer left a rating for this booking."}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-porcelain p-5 text-center">
              <MessageSquareText className="mx-auto text-berry" size={24} />
              <p className="mt-3 font-semibold">No recent feedback yet</p>
              <p className="mt-2 text-sm leading-6 text-ink/58">
                Feedback will appear here after completed bookings.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-ink/10 p-5 sm:flex-row">
          <button
            className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-ink px-5 font-semibold text-porcelain transition hover:bg-berry"
            onClick={onBook}
            type="button"
          >
            Book this stylist
          </button>
          <button
            className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-porcelain px-5 font-semibold text-ink transition hover:bg-cream"
            onClick={onClose}
            type="button"
          >
            Keep browsing
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
