"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { CalendarCheck, Gift, MessageSquareText, RefreshCw, Star, TicketCheck, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import type { Booking, Reward, RewardSummary, Stylist, UserSession } from "@/lib/types";

function formatBooking(booking: Booking) {
  return `${booking.date} at ${booking.startTime}`;
}

export function UserDashboard({ stylists }: { stylists: Stylist[] }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [points, setPoints] = useState(0);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [rewardCatalog, setRewardCatalog] = useState<RewardSummary[]>([]);
  const [currentBookings, setCurrentBookings] = useState<Booking[]>([]);
  const [history, setHistory] = useState<Booking[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [message, setMessage] = useState("");
  const [showRewardTable, setShowRewardTable] = useState(false);
  const [submittedFeedbackIds, setSubmittedFeedbackIds] = useState<Set<string>>(() => new Set());
  const firstEligibleReward = rewardCatalog.find((reward) => reward.eligible);
  const availableRewards = rewards.filter((reward) => (reward.status ?? "").toUpperCase() === "UNAVAILED");
  const hasRewardCatalog = rewardCatalog.length > 0;

  const stylistNames = useMemo(
    () => new Map(stylists.map((stylist) => [stylist.id, stylist.name])),
    [stylists]
  );

  async function loadUserData(session = api.getUserSession()) {
    setUser(session);
    if (!session?.id) {
      setPoints(0);
      setRewards([]);
      setRewardCatalog([]);
      setCurrentBookings([]);
      setHistory([]);
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const [rewardSummary, currentData, historyData] = await Promise.all([
        api.getUserRewardSummary(session.id),
        api.getCurrentBookings(session.id),
        api.getBookingHistory(session.id)
      ]);

      setPoints(rewardSummary.loyaltyPoints);
      setRewards(rewardSummary.ownedRewards ?? []);
      setRewardCatalog(rewardSummary.availableRewards ?? []);
      setCurrentBookings(currentData);
      setHistory(historyData);
      setStatus("idle");
    } catch {
      try {
        const [pointsData, rewardData, currentData, historyData] = await Promise.all([
        api.getUserPoints(session.id),
        api.getUserRewards(session.id),
        api.getCurrentBookings(session.id),
        api.getBookingHistory(session.id)
        ]);

        setPoints(pointsData);
        setRewards(rewardData);
        setRewardCatalog([]);
        setCurrentBookings(currentData);
        setHistory(historyData);
        setStatus("idle");
      } catch (error) {
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Unable to load account activity.");
      }
    }
  }

  useEffect(() => {
    void loadUserData();

    function syncUser() {
      void loadUserData();
    }

    window.addEventListener("salon-auth-change", syncUser);
    window.addEventListener("salon-booking-created", syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener("salon-auth-change", syncUser);
      window.removeEventListener("salon-booking-created", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  async function submitFeedback(event: FormEvent<HTMLFormElement>, booking: Booking) {
    event.preventDefault();
    if (!user?.id) return;

    const formData = new FormData(event.currentTarget);
    setStatus("loading");
    setMessage("Submitting feedback...");

    try {
      const response = await api.submitFeedback({
        bookingId: booking.id,
        userId: user.id,
        stylistId: booking.stylistId,
        rating: Number(formData.get("rating") ?? 5),
        comment: String(formData.get("comment") ?? "")
      });

      setStatus("success");
      setMessage(response || "Feedback submitted.");
      setSubmittedFeedbackIds((current) => new Set(current).add(booking.id));
      await loadUserData(user);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to submit feedback.");
    }
  }

  async function redeemReward(reward: RewardSummary) {
    if (!user?.id || !reward.eligible || status === "loading") return;

    setStatus("loading");
    setMessage(`Redeeming ${reward.pointsRequired} loyalty points...`);

    try {
      await api.redeemUserReward(user.id, reward.rewardId);
      setStatus("success");
      setMessage("Reward redeemed. You can use it on a future salon visit.");
      window.dispatchEvent(new Event("salon-reward-updated"));
      await loadUserData(user);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to redeem reward.");
    }
  }

  async function cancelBooking(booking: Booking) {
    setStatus("loading");
    setMessage("Cancelling booking...");

    try {
      await api.cancelBooking(booking.id);
      setStatus("success");
      setMessage("Booking cancelled.");
      window.dispatchEvent(new Event("salon-booking-created"));
      await loadUserData(user);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to cancel booking.");
    }
  }

  if (!user?.id) {
    return (
      <div className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-moss">Account</p>
        <h3 className="mt-3 font-display text-4xl font-semibold">Login to view rewards.</h3>
        <p className="mt-4 leading-7 text-ink/58">
          Your bookings, points and rewards appear here after signing in.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-soft sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-moss">Account</p>
          <h3 className="mt-3 font-display text-4xl font-semibold">Your activity</h3>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-porcelain transition hover:bg-berry disabled:opacity-60"
          disabled={status === "loading"}
          onClick={() => loadUserData(user)}
          type="button"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-cream p-4">
          <Star className="text-gold" size={20} />
          <p className="mt-4 text-sm text-ink/58">Loyalty points</p>
          <p className="font-display text-4xl font-semibold">{points}</p>
        </div>
        <div className="rounded-2xl bg-cream p-4">
          <Gift className="text-berry" size={20} />
          <p className="mt-4 text-sm text-ink/58">Rewards</p>
          <p className="font-display text-4xl font-semibold">{rewards.length}</p>
        </div>
        <div className="rounded-2xl bg-cream p-4">
          <CalendarCheck className="text-moss" size={20} />
          <p className="mt-4 text-sm text-ink/58">Current bookings</p>
          <p className="font-display text-4xl font-semibold">{currentBookings.length}</p>
        </div>
      </div>

      <div className="mt-6 rounded-[1.5rem] border border-ink/10 bg-porcelain p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-ink/60">
              <Gift size={16} />
              Reward redemption
            </h4>
            <p className="mt-2 text-sm leading-6 text-ink/58">
              Review each reward and its required loyalty points before redeeming.
            </p>
          </div>
          <button
            className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-porcelain transition hover:bg-berry disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!hasRewardCatalog || status === "loading"}
            onClick={() => setShowRewardTable((current) => !current)}
            type="button"
          >
            {showRewardTable ? "Hide rewards" : "Redeem rewards"}
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink/45">Your reward</p>
          {firstEligibleReward ? (
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-ink">{firstEligibleReward.rewardName}</p>
                <p className="mt-1 text-sm text-ink/58">
                  {firstEligibleReward.description || `${firstEligibleReward.pointsRequired} loyalty points required.`}
                </p>
              </div>
              <span className="rounded-full bg-moss/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-moss">
                Eligible
              </span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink/58">
              No eligible reward right now. Keep earning points to unlock one.
            </p>
          )}
        </div>

        {showRewardTable ? (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-ink/10 bg-white">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-[0.14em] text-ink/55">
                <tr>
                  <th className="px-4 py-3 font-bold">Reward</th>
                  <th className="px-4 py-3 font-bold">Loyalty points</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {rewardCatalog.map((reward) => (
                  <tr key={reward.rewardId}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{reward.rewardName}</p>
                      {reward.description ? <p className="mt-1 text-xs text-ink/52">{reward.description}</p> : null}
                    </td>
                    <td className="px-4 py-3 font-semibold">{reward.pointsRequired}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${
                          reward.eligible
                            ? "bg-gold/20 text-gold border border-gold/40"
                            : "bg-gray-100 text-gray-500 border border-gray-200"
                        }`}
                      >
                        {reward.eligible ? "Eligible" : "Locked"}
                      </span>
                    </td>
                    
                  </tr>
                ))}
                {!rewardCatalog.length ? (
                  <tr>
                    <td className="px-4 py-5 text-ink/52" colSpan={3}>
                      Reward options are not available yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}

        {availableRewards.length ? (
          <p className="mt-3 text-sm font-semibold text-moss">
            {availableRewards.length} reward{availableRewards.length === 1 ? "" : "s"} available for booking.
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section>
          <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-ink/60">
            <TicketCheck size={16} />
            Upcoming
          </h4>
          <div className="mt-3 grid gap-3">
            {currentBookings.map((booking) => (
              <div key={booking.id} className="rounded-2xl border border-ink/10 bg-porcelain p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{stylistNames.get(booking.stylistId) ?? "Stylist"}</p>
                    <p className="mt-1 text-sm text-ink/58">{formatBooking(booking)} - {booking.serviceType}</p>
                  </div>
                  <button
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold text-berry transition hover:bg-berry hover:text-porcelain disabled:opacity-50"
                    disabled={status === "loading"}
                    onClick={() => cancelBooking(booking)}
                    type="button"
                  >
                    <XCircle size={14} />
                    Cancel
                  </button>
                </div>
              </div>
            ))}
            {!currentBookings.length ? <p className="text-sm text-ink/52">No current bookings.</p> : null}
          </div>
        </section>

        <section>
          <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-ink/60">
            <MessageSquareText size={16} />
            History
          </h4>
          <div className="mt-3 grid gap-3">
            {history.map((booking) => (
              <div key={booking.id} className="rounded-2xl border border-ink/10 bg-porcelain p-4">
  <p className="font-semibold">
    {stylistNames.get(booking.stylistId) ?? "Stylist"}
  </p>

  <p className="mt-1 text-sm text-ink/58">
    {formatBooking(booking)} - {booking.status ?? "Completed"}
  </p>

  {booking.status === "COMPLETED" &&
   !booking.feedbackGiven &&
   !submittedFeedbackIds.has(booking.id) ? (
    <form
      className="mt-4 grid gap-3"
      onSubmit={(event) => submitFeedback(event, booking)}
    >
      <select
        className="h-10 rounded-xl border border-ink/10 bg-white px-3 text-sm"
        name="rating"
        defaultValue="5"
      >
        {[5, 4, 3, 2, 1].map((rating) => (
          <option key={rating} value={rating}>
            {rating} stars
          </option>
        ))}
      </select>

      <textarea
        className="min-h-20 rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none ring-berry/20 focus:ring-4"
        name="comment"
        placeholder="Share feedback (optional)"
      />

      <button
        className="h-10 rounded-full bg-berry px-4 text-sm font-semibold text-porcelain transition hover:bg-ink"
        type="submit"
      >
        Submit feedback
      </button>
    </form>
  ) : null}
</div>
            ))}
            {!history.length ? <p className="text-sm text-ink/52">No completed bookings yet.</p> : null}
          </div>
        </section>
      </div>

      

      {message ? (
        <p className={`mt-4 text-sm leading-6 ${status === "error" ? "text-berry" : "text-moss"}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
