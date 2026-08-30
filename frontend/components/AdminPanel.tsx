"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { BarChart3, CalendarCheck, ChartPie, CheckCircle2, Clock3, LayoutDashboard, LockKeyhole, RefreshCw, Scissors, Star, Trophy, UsersRound } from "lucide-react";
import { api } from "@/lib/api";
import type { AdminBooking, AdminStatistics, Booking, Stylist, StylistLeaderboard, StylistStats, UserProfile } from "@/lib/types";

function formatBookingTime(booking: AdminBooking) {
  const date = booking.date ?? "Unscheduled";
  const time = booking.startTime ?? "Time pending";
  return `${date} at ${time}`;
}

function formatCapsuleTime(booking: AdminBooking) {
  const startTime = booking.startTime ?? "Time pending";
  const endTime = booking.endTime ? ` - ${booking.endTime}` : "";
  return `${startTime}${endTime}`;
}

function normalizeTime(time?: string) {
  if (!time) return "";
  const [hour = "0", minute = "0"] = time.split(":");
  return `${String(Number(hour)).padStart(2, "0")}:${String(Number(minute)).padStart(2, "0")}`;
}

function addOneHour(time: string) {
  const [hour = "0", minute = "0"] = time.split(":");
  const date = new Date();
  date.setHours(Number(hour) + 1, Number(minute), 0, 0);

  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function minutesFromStartOfDay(time?: string) {
  const [hour = "0", minute = "0"] = normalizeTime(time).split(":");
  return Number(hour) * 60 + Number(minute);
}

function buildHourlyShiftSlots(startTime?: string, endTime?: string) {
  const start = normalizeTime(startTime || "08:00");
  const end = normalizeTime(endTime || "16:00");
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

function sortSlotsForShift(slots: string[], startTime?: string) {
  const startMinutes = minutesFromStartOfDay(startTime || slots[0] || "00:00");

  return [...slots].sort((first, second) => {
    const firstMinutes = minutesFromStartOfDay(first);
    const secondMinutes = minutesFromStartOfDay(second);
    const firstOffset = firstMinutes < startMinutes ? firstMinutes + 24 * 60 - startMinutes : firstMinutes - startMinutes;
    const secondOffset = secondMinutes < startMinutes ? secondMinutes + 24 * 60 - startMinutes : secondMinutes - startMinutes;
    return firstOffset - secondOffset;
  });
}

function getSlotAvailability(slot: string, selectedDate: string, now: Date, shiftStart?: string) {
  const slotStart = new Date(`${selectedDate}T${slot}`);
  if (shiftStart && minutesFromStartOfDay(slot) < minutesFromStartOfDay(shiftStart)) {
    slotStart.setDate(slotStart.getDate() + 1);
  }
  const availableWindowEnd = new Date(slotStart);
  availableWindowEnd.setMinutes(availableWindowEnd.getMinutes() + 10);
  const slotEnd = new Date(slotStart);
  slotEnd.setHours(slotEnd.getHours() + 1);

  if (now >= slotStart && now < availableWindowEnd) {
    return "available-now";
  }

  if (now >= availableWindowEnd && now < slotEnd) {
    return "closed-unbooked";
  }

  if (now >= slotEnd) {
    return "closed";
  }

  return "available";
}

function isPaymentComplete(booking: AdminBooking) {
  return booking.paymentStatus === "COMPLETED";
}

function isPastBooking(booking: AdminBooking) {
  return booking.status === "COMPLETED" && isPaymentComplete(booking);
}

function formatFieldValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "-";
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function getUserColumns(users: UserProfile[]) {
  const priorityColumns = ["id", "name", "email", "phone", "loyaltyPoints"];
  const fieldSet = new Set<string>();

  users.forEach((user) => {
    Object.keys(user).forEach((key) => fieldSet.add(key));
  });

  return [
  ...priorityColumns.filter((key) => fieldSet.has(key)),
  ...Array.from(fieldSet).filter(
    (key) =>
      !priorityColumns.includes(key) &&
      key !== "password"
  )
];
}

function formatNumber(value?: number) {
  return Number(value ?? 0).toLocaleString("en-IN");
}

function getStatValue(stat: StylistStats, range: "weekly" | "monthly" | "yearly") {
  if (range === "weekly") return stat.weeklyCustomers;
  if (range === "monthly") return stat.monthlyCustomers;
  return stat.yearlyCustomers;
}

function StatBarChart({
  range,
  stats
}: {
  range: "weekly" | "monthly" | "yearly";
  stats: StylistStats[];
}) {
  const chartStats = stats.filter((stat) => getStatValue(stat, range) > 0);
  const maxValue = Math.max(1, ...chartStats.map((stat) => getStatValue(stat, range)));

  return (
    <div className="h-full border border-ink/10 bg-white p-5 shadow-soft">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-berry">
            <BarChart3 size={16} />
            Bar chart
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold">Customers by stylist</h2>
        </div>
        <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink/60">{range}</span>
      </div>

      <div className="grid gap-4">
        {chartStats.map((stat) => {
          const value = getStatValue(stat, range);
          const width = `${Math.max(8, (value / maxValue) * 100)}%`;

          return (
            <div key={stat.stylistId ?? stat.stylistName}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="max-w-[12rem] truncate font-semibold">{stat.stylistName ?? "Unnamed stylist"}</span>
                <span className="text-ink/58">{formatNumber(value)}</span>
              </div>
              <div className="h-10 overflow-hidden rounded-full bg-porcelain">
                <div
                  className="flex h-full items-center justify-end rounded-full bg-berry px-3 text-xs font-bold text-porcelain transition-[width] duration-500"
                  style={{ width }}
                >
                  {formatNumber(value)}
                </div>
              </div>
            </div>
          );
        })}
        {!chartStats.length ? (
          <div className="flex min-h-56 items-center justify-center rounded-[1.25rem] bg-porcelain text-sm text-ink/55">
            No stylist customer data for this range.
          </div>
        ) : null}
      </div>
    </div>
  );
}

function buildPieSlices(stats: StylistStats[], range: "weekly" | "monthly" | "yearly") {
  const colors = ["#8e3555", "#4d664e", "#c59d5f", "#171412", "#ff8000", "#7e8b63"];
  const entries = stats
    .map((stat, index) => ({
      color: colors[index % colors.length],
      label: stat.stylistName ?? "Unnamed stylist",
      value: getStatValue(stat, range)
    }))
    .filter((entry) => entry.value > 0);
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  let cumulative = 0;

  return {
    entries,
    total,
    gradient: entries
      .map((entry) => {
        const start = total ? (cumulative / total) * 100 : 0;
        cumulative += entry.value;
        const end = total ? (cumulative / total) * 100 : 0;
        return `${entry.color} ${start}% ${end}%`;
      })
      .join(", ")
  };
}

function StatPieChart({
  range,
  stats
}: {
  range: "weekly" | "monthly" | "yearly";
  stats: StylistStats[];
}) {
  const pie = buildPieSlices(stats, range);

  return (
    <div className="h-full border border-ink/10 bg-white p-5 shadow-soft">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-moss">
            <ChartPie size={16} />
            Pie chart
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold">Customer share</h2>
        </div>
        <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink/60">
          {formatNumber(pie.total)} total
        </span>
      </div>

      {pie.total ? (
        <div className="grid gap-6 md:grid-cols-[12rem_1fr] md:items-center">
          <div
            aria-label="Stylist customer share pie chart"
            className="mx-auto aspect-square w-48 rounded-full shadow-soft"
            style={{ background: `conic-gradient(${pie.gradient})` }}
          />
          <div className="grid gap-3">
            {pie.entries.map((entry) => (
              <div key={entry.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex min-w-0 items-center gap-2">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="truncate font-semibold">{entry.label}</span>
                </span>
                <span className="text-ink/58">{Math.round((entry.value / pie.total) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-56 items-center justify-center rounded-[1.25rem] bg-porcelain text-sm text-ink/55">
          No completed customer share yet.
        </div>
      )}
    </div>
  );
}

function AppointmentTable({
  bookings,
  emptyMessage,
  isCancelled,
  isPast,
  status,
  onUpdate
}: {
  bookings: AdminBooking[];
  emptyMessage: string;
  isCancelled?: boolean;
  isPast?: boolean;
  status: "idle" | "loading" | "error";
  onUpdate: (event: FormEvent<HTMLFormElement>, id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-cream text-xs uppercase tracking-[0.14em] text-ink/58">
          <tr>
            <th className="px-5 py-4 font-semibold">User name</th>
            <th className="px-5 py-4 font-semibold">Selected stylist</th>
            <th className="px-5 py-4 font-semibold">Booking time</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 font-semibold">Payment</th>
            <th className="px-5 py-4 font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} className="border-t border-ink/10 transition-colors duration-300 hover:bg-cream/45">
              <td className="px-5 py-4 font-semibold">{booking.userName ?? "Unknown user"}</td>
              <td className="px-5 py-4">{booking.stylistName ?? "Unassigned"}</td>
              <td className="px-5 py-4">{formatBookingTime(booking)}</td>
              <td className="px-5 py-4">{booking.status ?? "Pending"}</td>
              <td className="px-5 py-4">{booking.paymentStatus ?? "PENDING"}</td>
              <td className="px-5 py-4">
                {isPast || isCancelled ? (
                  <span className={`inline-flex h-9 items-center justify-center px-3 text-xs font-semibold text-white ${isCancelled ? "bg-berry" : "bg-moss"}`}>
                    {isCancelled ? "Cancelled" : "Paid"}
                  </span>
                ) : (
                  <div className="flex flex-col gap-3">

                    <form className="grid min-w-56 gap-2" onSubmit={(event) => onUpdate(event, booking.id)}>
                      <select className="h-9 border border-ink/10 bg-porcelain px-2 text-xs" name="paymentStatus" defaultValue={booking.paymentStatus ?? "PENDING"}>
                        <option value="PENDING">Payment pending</option>
                        <option value="COMPLETED">Payment completed</option>
                      </select>
                      <input className="h-9 border border-ink/10 bg-porcelain px-2 text-xs" name="addOns" placeholder="Add-ons, comma separated" defaultValue={booking.addOns?.join(", ") ?? ""} />
                      <label className="flex items-center gap-2 text-xs text-ink/65">
                        <input name="rewardUsed" type="checkbox" defaultChecked={booking.rewardUsed} />
                        Reward used
                      </label>
                      <button className="h-9 bg-berry px-3 text-xs font-semibold text-porcelain transition hover:bg-ink disabled:opacity-60" disabled={status === "loading"} type="submit">
                        Update payment
                      </button>
                    </form>
                  </div>
                )}
              </td>
            </tr>
          ))}
          {!bookings.length ? (
            <tr>
              <td className="px-5 py-10 text-center text-ink/55" colSpan={6}>
                {emptyMessage}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

export function AdminPanel() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [todayBookings, setTodayBookings] = useState<Booking[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [leaderboard, setLeaderboard] = useState<StylistLeaderboard[]>([]);
  const [statistics, setStatistics] = useState<AdminStatistics | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [slotsByStylist, setSlotsByStylist] = useState<Record<string, string[]>>({});
  const [bookingOverrides, setBookingOverrides] = useState<Record<string, Partial<AdminBooking>>>({});
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedStylistId, setSelectedStylistId] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [minimumPoints, setMinimumPoints] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(5);
  const [isVisualizationOpen, setIsVisualizationOpen] = useState(false);
  const [chartRange, setChartRange] = useState<"weekly" | "monthly" | "yearly">("weekly");
  const [now, setNow] = useState(() => new Date());
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAuthed) return;

    const interval = window.setInterval(() => {
      void loadAdminData(selectedDate, bookingOverrides, { silent: true });
    }, 10_000);

    return () => window.clearInterval(interval);
  }, [bookingOverrides, isAuthed, selectedDate]);

  const confirmedCount = useMemo(
    () => bookings.filter((booking) => booking.status === "CONFIRMED").length,
    [bookings]
  );

  const usersWithBookings = useMemo(() => {
    const users = new Map<string, AdminBooking[]>();

    bookings.forEach((booking) => {
      const name = booking.userName ?? "Unknown user";
      users.set(name, [...(users.get(name) ?? []), booking]);
    });

    return Array.from(users.entries()).map(([name, userBookings]) => ({
      name,
      bookings: userBookings
    }));
  }, [bookings]);

  const upcomingBookings = useMemo(
    () => bookings.filter((booking) => booking.status !== "CANCELLED" && !isPastBooking(booking)),
    [bookings]
  );

  const pastBookings = useMemo(
    () => bookings.filter((booking) => isPastBooking(booking)),
    [bookings]
  );

  const cancelledBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "CANCELLED"),
    [bookings]
  );

  const selectedStylist = useMemo(
    () => stylists.find((stylist) => stylist.id === selectedStylistId),
    [selectedStylistId, stylists]
  );

  const userColumns = useMemo(() => getUserColumns(users), [users]);

  const roleOptions = useMemo(
    () => Array.from(new Set(users.map((user) => String(user.role ?? "")).filter(Boolean))),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    const minimumPointValue = minimumPoints ? Number(minimumPoints) : null;

    return users.filter((user) => {
      const matchesQuery = query
        ? Object.values(user).some((value) => formatFieldValue(value).toLowerCase().includes(query))
        : true;
      const matchesRole = userRoleFilter === "all" || String(user.role ?? "") === userRoleFilter;
      const matchesPoints =
        minimumPointValue === null || Number(user.loyaltyPoints ?? 0) >= minimumPointValue;

      return matchesQuery && matchesRole && matchesPoints;
    });
  }, [minimumPoints, userRoleFilter, userSearch, users]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const paginatedUsers = useMemo(
    () => filteredUsers.slice((userPage - 1) * usersPerPage, userPage * usersPerPage),
    [filteredUsers, userPage, usersPerPage]
  );

  function getStylistBookings(stylist: Stylist) {
    return bookings.filter((booking) => booking.stylistName === stylist.name);
  }

  function getStylistDateBookings(stylist: Stylist) {
    return getStylistBookings(stylist).filter((booking) => booking.date === selectedDate);
  }

  async function loadAdminData(date = selectedDate, overrides = bookingOverrides, options: { silent?: boolean } = {}) {
    if (!options.silent) {
      setStatus("loading");
      setMessage("");
    }

    try {
      const [bookingData, rawBookingData, stylistData] = await Promise.all([
        api.getAdminBookings(),
        api.getAdminRawBookings(),
        api.getAdminStylists()
      ]);
      const [todayData, userData, leaderboardData, statisticsData] = await Promise.all([
        api.getTodayAdminBookings(),
        api.searchAdminUsers(""),
        api.getAdminLeaderboard(),
        api.getAdminStatistics()
      ]);
      const slotEntries = await Promise.all(
        stylistData
          .filter((stylist) => Boolean(stylist.id))
          .map(async (stylist) => {
            try {
              const slots = await api.getAdminSlots(stylist.id!, date);
              return [stylist.id!, slots] as const;
            } catch {
              return [stylist.id!, []] as const;
            }
          })
      );

      const rawBookingMap = new Map(rawBookingData.map((booking) => [booking.id, booking]));
      setBookings(
        bookingData.map((booking) => ({
          ...rawBookingMap.get(booking.id),
          ...booking,
          ...overrides[booking.id]
        }))
      );
      setTodayBookings(todayData);
      setUsers(userData);
      setLeaderboard(leaderboardData);
      setStatistics(statisticsData);
      setStylists(stylistData);
      setSlotsByStylist(Object.fromEntries(slotEntries));
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to load admin data.");
    }
  }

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
      setIsAuthed(true);
      setMessage("");
      await loadAdminData();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Admin login failed.");
    }
  }

  

  async function submitUserSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setStatus("loading");
    setMessage("");

    try {
      const userData = await api.searchAdminUsers(userSearch.trim());
      setUsers(userData);
      setUserPage(1);
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to search users.");
    }
  }

  async function updateBooking(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const addOns = String(formData.get("addOns") ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    setStatus("loading");
    setMessage("");

    try {
      const paymentStatus = String(formData.get("paymentStatus") ?? "PENDING");
      const currentBooking = bookings.find((booking) => booking.id === id);
      console.log("CURRENT BOOKING:", currentBooking);
      const rewardUsed = formData.get("rewardUsed") === "on";

      await api.updateAdminBooking(id, {
        paymentStatus,
        addOns,
        rewardUsed
      });

      

      const nextOverrides = {
        ...bookingOverrides,
        [id]: {
          paymentStatus,
          addOns,
          rewardUsed,
          status: paymentStatus === "COMPLETED" ? "COMPLETED" : currentBooking?.status
        }
      };

      setBookingOverrides(nextOverrides);
      setBookings((current) =>
        current.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                addOns,
                paymentStatus,
                rewardUsed,
                status: paymentStatus === "COMPLETED" ? "COMPLETED" : booking.status
              }
            : booking
        )
      );
      await loadAdminData(selectedDate, nextOverrides, { silent: true });
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to update booking.");
    }
  }

  if (!isAuthed) {
    return (
      <section className="grid min-h-screen bg-porcelain px-4 py-10 sm:px-6 lg:grid-cols-[.85fr_1.15fr]">
        <div className="flex flex-col justify-between rounded-none bg-ink p-8 text-porcelain lg:p-12">
          <a href="/" className="font-display text-3xl font-bold">
            Radmonk Salon
          </a>
          <div className="max-w-xl py-16">
            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold text-ink">
              <LockKeyhole size={22} />
            </div>
            <h1 className="font-display text-5xl font-semibold leading-none sm:text-7xl">
              Admin operations.
            </h1>
            <p className="mt-6 leading-8 text-white/70">
              A separate workspace for tracking stylist bookings, availability and appointment engagement.
            </p>
          </div>
          <p className="text-sm uppercase tracking-[0.18em] text-white/45">Admin login only</p>
        </div>

        <div className="flex items-center justify-center py-12 lg:py-0">
          <form onSubmit={submitLogin} className="w-full max-w-md border border-ink/10 bg-white p-6 shadow-soft sm:p-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-berry">Secure access</p>
            <h2 className="font-display text-4xl font-semibold">Sign in as admin</h2>
            <div className="mt-8 grid gap-4">
              <input className="h-12 border border-ink/10 bg-porcelain px-4 outline-none ring-berry/20 focus:ring-4" name="email" placeholder="Admin email" type="email" required />
              <input className="h-12 border border-ink/10 bg-porcelain px-4 outline-none ring-berry/20 focus:ring-4" name="password" placeholder="Password" type="password" required />
              <button className="inline-flex h-12 items-center justify-center gap-2 bg-ink font-semibold text-porcelain transition hover:bg-berry disabled:cursor-wait disabled:opacity-70" disabled={status === "loading"} type="submit">
                <LockKeyhole size={17} />
                {status === "loading" ? "Signing in" : "Enter admin panel"}
              </button>
            </div>
            {message ? <p className="mt-4 text-sm leading-6 text-berry">{message}</p> : null}
          </form>
        </div>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-porcelain text-ink">
      <header className="border-b border-ink/10 bg-white px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <a href="/" className="font-display text-3xl font-bold">Radmonk Salon</a>
            <p className="mt-1 text-sm text-ink/58">Admin panel</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => {
                setIsVisualizationOpen(true);
                window.setTimeout(() => document.getElementById("admin-visualization")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
              }}
              className="inline-flex h-11 items-center justify-center gap-2 bg-berry px-5 text-sm font-semibold text-porcelain transition hover:bg-ink"
              type="button"
            >
              <LayoutDashboard size={16} />
              Visualization
            </button>
            <button onClick={() => loadAdminData()} className="inline-flex h-11 items-center justify-center gap-2 bg-ink px-5 text-sm font-semibold text-porcelain transition hover:bg-berry" type="button">
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="border border-ink/10 bg-white p-5 shadow-soft">
            <CalendarCheck className="text-berry" />
            <p className="mt-6 text-sm text-ink/58">Total bookings</p>
            <p className="font-display text-5xl font-semibold">{bookings.length}</p>
          </div>
          <div className="border border-ink/10 bg-white p-5 shadow-soft">
            <UsersRound className="text-moss" />
            <p className="mt-6 text-sm text-ink/58">Live appointments</p>
            <p className="font-display text-5xl font-semibold">{confirmedCount}</p>
          </div>
          <div className="border border-ink/10 bg-white p-5 shadow-soft">
            <CheckCircle2 className="text-gold" />
            <p className="mt-6 text-sm text-ink/58">Today's bookings</p>
            <p className="font-display text-5xl font-semibold">{todayBookings.length}</p>
          </div>
        </div>

        {isVisualizationOpen ? (
          <div id="admin-visualization" className="mt-8 overflow-hidden border border-ink/10 bg-white shadow-soft">
            <div className="flex flex-col gap-4 border-b border-ink/10 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-berry">
                  <LayoutDashboard size={16} />
                  Admin visualization
                </div>
                <h1 className="mt-2 font-display text-4xl font-semibold">Booking performance dashboard</h1>
                <p className="mt-1 text-sm text-ink/55">Responsive charts from the admin statistics API.</p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="inline-grid grid-cols-3 overflow-hidden border border-ink/10 bg-porcelain text-sm font-semibold">
                  {(["weekly", "monthly", "yearly"] as const).map((range) => (
                    <button
                      key={range}
                      className={`h-10 px-4 capitalize transition ${
                        chartRange === range ? "bg-ink text-porcelain" : "text-ink/60 hover:bg-cream"
                      }`}
                      onClick={() => setChartRange(range)}
                      type="button"
                    >
                      {range}
                    </button>
                  ))}
                </div>
                <button
                  className="h-10 border border-ink/10 px-4 text-sm font-semibold text-ink/65 transition hover:bg-cream"
                  onClick={() => setIsVisualizationOpen(false)}
                  type="button"
                >
                  Hide
                </button>
              </div>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-3">
              <div className="border border-ink/10 bg-porcelain p-5">
                <p className="text-sm text-ink/58">Weekly bookings</p>
                <p className="font-display text-5xl font-semibold">{formatNumber(statistics?.weeklyBookings)}</p>
              </div>
              <div className="border border-ink/10 bg-porcelain p-5">
                <p className="text-sm text-ink/58">Monthly bookings</p>
                <p className="font-display text-5xl font-semibold">{formatNumber(statistics?.monthlyBookings)}</p>
              </div>
              <div className="border border-ink/10 bg-porcelain p-5">
                <p className="text-sm text-ink/58">Yearly bookings</p>
                <p className="font-display text-5xl font-semibold">{formatNumber(statistics?.yearlyBookings)}</p>
              </div>
            </div>

            <div className="grid gap-5 p-5 pt-0 xl:grid-cols-[1.05fr_.95fr]">
              <StatBarChart range={chartRange} stats={statistics?.stylistStats ?? []} />
              <StatPieChart range={chartRange} stats={statistics?.stylistStats ?? []} />
            </div>
          </div>
        ) : null}

        <div className="mt-8 overflow-hidden border border-ink/10 bg-white shadow-soft">
          <div className="flex flex-col gap-3 border-b border-ink/10 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-berry">
                <Trophy size={16} />
                Stylist leaderboard
              </div>
              <h1 className="mt-2 font-display text-4xl font-semibold">Top performing artists</h1>
              <p className="mt-1 text-sm text-ink/55">Admin-only view from the leaderboard DTO.</p>
            </div>
            <span className="inline-flex h-9 items-center rounded-full bg-ink px-3 text-xs font-semibold text-porcelain">
              {leaderboard.length} stylists
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-[0.14em] text-ink/58">
                <tr>
                  <th className="px-5 py-4 font-semibold">Rank</th>
                  <th className="px-5 py-4 font-semibold">Stylist</th>
                  <th className="px-5 py-4 font-semibold">Stylist ID</th>
                  <th className="px-5 py-4 font-semibold">Customers attended</th>
                  <th className="px-5 py-4 font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((stylist) => (
                  <tr key={stylist.stylistId ?? stylist.stylistName ?? stylist.rank} className="border-t border-ink/10 transition hover:bg-cream/45">
                    <td className="px-5 py-4">
                      <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-ink px-3 font-bold text-porcelain">
                        #{stylist.rank}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold">{stylist.stylistName ?? "Unnamed stylist"}</td>
                    <td className="px-5 py-4 text-ink/58">{stylist.stylistId ?? "-"}</td>
                    <td className="px-5 py-4">{stylist.customersAttended}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-berry">
                        <Star size={15} fill="currentColor" />
                        {Number(stylist.rating ?? 0).toFixed(1)}
                      </span>
                    </td>
                  </tr>
                ))}
                {!leaderboard.length ? (
                  <tr>
                    <td className="px-5 py-10 text-center text-ink/55" colSpan={5}>
                      No stylist leaderboard data found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-4xl font-semibold">Users dashboard</h1>
              <p className="mt-1 text-sm text-ink/55">Manage customer profiles, loyalty rewards and account information.</p>
            </div>
            <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[14rem_9rem_9rem_7rem_auto]" onSubmit={submitUserSearch}>
              <input
                className="h-11 border border-ink/10 bg-porcelain px-3 text-sm outline-none ring-berry/20 focus:ring-4"
                onChange={(event) => {
                  setUserSearch(event.target.value);
                  setUserPage(1);
                }}
                placeholder="Search any field"
                value={userSearch}
              />
              <select
                className="h-11 border border-ink/10 bg-porcelain px-3 text-sm outline-none ring-berry/20 focus:ring-4"
                onChange={(event) => {
                  setUserRoleFilter(event.target.value);
                  setUserPage(1);
                }}
                value={userRoleFilter}
              >
                <option value="all">All roles</option>
                {roleOptions.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              <input
                className="h-11 border border-ink/10 bg-porcelain px-3 text-sm outline-none ring-berry/20 focus:ring-4"
                min="0"
                onChange={(event) => {
                  setMinimumPoints(event.target.value);
                  setUserPage(1);
                }}
                placeholder="Min points"
                type="number"
                value={minimumPoints}
              />
              <select
                className="h-11 border border-ink/10 bg-porcelain px-3 text-sm outline-none ring-berry/20 focus:ring-4"
                onChange={(event) => {
                  setUsersPerPage(Number(event.target.value));
                  setUserPage(1);
                }}
                value={usersPerPage}
              >
                {[5, 10, 20].map((count) => (
                  <option key={count} value={count}>{count} rows</option>
                ))}
              </select>
              <button className="h-11 bg-ink px-4 text-sm font-semibold text-porcelain transition hover:bg-berry" type="submit">
                Search
              </button>
            </form>
          </div>

          <div className="mt-5 overflow-x-auto border border-ink/10">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-[0.14em] text-ink/58">
                <tr>
                  {userColumns.map((column) => (
                    <th key={column} className="whitespace-nowrap px-4 py-3 font-semibold">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr key={String(user.id ?? user.email ?? user.name)} className="border-t border-ink/10 transition hover:bg-cream/45">
                    {userColumns.map((column) => (
                      <td key={column} className="max-w-[18rem] truncate px-4 py-3">
                        {formatFieldValue(user[column])}
                      </td>
                    ))}
                  </tr>
                ))}
                {!paginatedUsers.length ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-ink/55" colSpan={Math.max(1, userColumns.length)}>
                      No users match the current search and filters.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col gap-3 text-sm text-ink/58 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {paginatedUsers.length ? (userPage - 1) * usersPerPage + 1 : 0}
              {" - "}
              {Math.min(userPage * usersPerPage, filteredUsers.length)} of {filteredUsers.length} users
            </p>
            <div className="flex items-center gap-2">
              <button
                className="h-9 border border-ink/10 px-3 font-semibold transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-45"
                disabled={userPage <= 1}
                onClick={() => setUserPage((page) => Math.max(1, page - 1))}
                type="button"
              >
                Previous
              </button>
              <span className="px-2">Page {userPage} of {totalUserPages}</span>
              <button
                className="h-9 border border-ink/10 px-3 font-semibold transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-45"
                disabled={userPage >= totalUserPages}
                onClick={() => setUserPage((page) => Math.min(totalUserPages, page + 1))}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 border border-ink/10 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="font-display text-4xl font-semibold">Stylist availability</h1>
              <p className="mt-1 text-sm text-ink/55">Slots and bookings for the selected date.</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                className="h-11 border border-ink/10 bg-porcelain px-3 text-sm outline-none ring-berry/20 focus:ring-4"
                onChange={(event) => setSelectedDate(event.target.value)}
                type="date"
                value={selectedDate}
              />
              <button className="h-11 bg-ink px-4 text-sm font-semibold text-porcelain transition hover:bg-berry" onClick={() => loadAdminData(selectedDate)} type="button">
                Load
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {stylists.map((stylist) => {
              const stylistBookings = getStylistDateBookings(stylist);
              const bookedBySlot = new Map(stylistBookings.map((booking) => [normalizeTime(booking.startTime), booking]));
              const shiftSlots = buildHourlyShiftSlots(stylist.shiftStart, stylist.shiftEnd);
              const displaySlots = sortSlotsForShift(
                Array.from(new Set([...shiftSlots, ...Array.from(bookedBySlot.keys())])),
                stylist.shiftStart
              );
              const isSelected = selectedStylistId === stylist.id;

              return (
                <article
                  key={stylist.id ?? stylist.name}
                  className={`cursor-pointer border p-4 transition duration-300 ${
                    isSelected
                      ? "border-berry bg-ink text-porcelain shadow-soft"
                      : "border-ink/10 bg-porcelain hover:-translate-y-1 hover:border-berry/40"
                  }`}
                  onClick={() => setSelectedStylistId((current) => (current === stylist.id ? "" : stylist.id ?? ""))}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold">{stylist.name}</h2>
                      <p className={`mt-1 text-sm ${isSelected ? "text-white/60" : "text-ink/55"}`}>
                        {stylist.status ?? "Available"}
                      </p>
                    </div>
                    <Scissors className={isSelected ? "text-gold" : "text-berry"} size={20} />
                  </div>
                  <p className={`mt-4 flex items-center gap-2 text-sm font-semibold ${isSelected ? "text-gold" : "text-moss"}`}>
                    <Clock3 size={16} />
                    {stylist.shiftStart ?? "Start"} - {stylist.shiftEnd ?? "End"}
                  </p>
                  <div className="mt-4 flex gap-3 overflow-x-auto scroll-smooth pb-2">
                    {displaySlots.length ? (
                      displaySlots.map((slot) => {
                        const booking = bookedBySlot.get(slot);

                        if (booking) {
                          return (
                            <div
                              key={`${slot}-${booking.id}`}
                              className={`group relative min-w-[13rem] overflow-hidden rounded-full border border-white/10 bg-zinc-500/20 px-4 py-3 text-left text-sm font-semibold grayscale transition duration-300 ${
                                isSelected ? "text-white/70" : "text-ink/70"
                              }`}
                            >
                              <span className="absolute inset-y-1 left-1 w-10 rounded-full bg-white/20 transition group-hover:translate-x-2" />
                              <span className="relative flex items-center justify-between gap-4">
                                <span>
                                  <span className="block text-sm">{booking.userName ?? "Unknown user"}</span>
                                  <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">
                                    {booking.userPhone ?? "Phone not available"}
                                  </span>
                                  <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">
                                    {formatCapsuleTime(booking)}
                                  </span>
                                </span>
                                <span className="text-[10px] uppercase tracking-[0.16em] opacity-70">
                                  {booking.status ?? "Booked"}
                                </span>
                              </span>
                            </div>
                          );
                        }

                        const slotAvailability = getSlotAvailability(slot, selectedDate, now, stylist.shiftStart);
                        const capsuleLabel =
                          slotAvailability === "available-now"
                            ? "Available now"
                            : slotAvailability === "closed-unbooked"
                              ? "Closed - Not booked"
                              : slotAvailability === "closed"
                                ? "Closed"
                                : "Available";
                        const slotClass =
                          slotAvailability === "available-now"
                            ? "animate-pulse border-gold bg-gold/20 text-gold shadow-[0_0_26px_rgba(197,157,95,.24)]"
                            : slotAvailability === "closed-unbooked" || slotAvailability === "closed"
                              ? "cursor-not-allowed border-white/10 bg-white/[0.04] text-white/35"
                              : "border-berry/40 bg-[linear-gradient(135deg,rgba(142,53,85,.28),rgba(197,157,95,.12))] text-porcelain shadow-[0_0_24px_rgba(142,53,85,.18)]";

                        return (
                          <div
                            key={slot}
                            className={`group relative min-w-[13rem] overflow-hidden rounded-full border px-4 py-3 text-left text-sm font-semibold transition duration-300 ${slotClass}`}
                          >
                            <span className="absolute inset-y-1 left-1 w-10 rounded-full bg-white/10 transition group-hover:translate-x-2" />
                            <span className="relative flex items-center justify-between gap-4">
                              <span>
                                <span className="block text-sm">{slot} - {addOneHour(slot)}</span>
                                <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">
                                  1 hr session
                                </span>
                              </span>
                              <span className="text-[10px] uppercase tracking-[0.16em] opacity-70">
                                {capsuleLabel}
                              </span>
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <span className={`text-sm ${isSelected ? "text-white/45" : "text-ink/50"}`}>No open slots loaded.</span>
                    )}
                  </div>
                  <p className="mt-4 text-sm font-semibold">{stylistBookings.length} bookings tracked</p>
                </article>
              );
            })}
          </div>

          {selectedStylist ? (
            <div className="mt-5 overflow-hidden border border-ink/10 bg-ink p-4 text-porcelain transition-all duration-500">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Booking capsules</p>
                  <h2 className="mt-1 font-display text-3xl font-semibold">{selectedStylist.name}</h2>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/60">
                  {getStylistDateBookings(selectedStylist).length} bookings
                </span>
              </div>

              <div className="relative flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
                {getStylistDateBookings(selectedStylist).map((booking) => {
                  const paid = isPaymentComplete(booking);
                  return (
                    <div
                      key={booking.id}
                      className={`group relative min-w-[14rem] overflow-hidden rounded-full border px-4 py-3 text-left text-sm font-semibold transition duration-300 ${
                        paid
                          ? "border-moss bg-moss/20 text-moss shadow-[0_0_24px_rgba(77,102,78,.22)]"
                          : "border-berry/40 bg-[linear-gradient(135deg,rgba(142,53,85,.28),rgba(197,157,95,.12))] text-porcelain shadow-[0_0_24px_rgba(142,53,85,.18)]"
                      }`}
                    >
                      <span className="absolute inset-y-1 left-1 w-10 rounded-full bg-white/10 transition group-hover:translate-x-2" />
                      <span className="relative flex items-center justify-between gap-4">
                        <span>
                          <span className="block text-sm">{booking.userName ?? "Unknown user"}</span>
                          <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">
                            {booking.userPhone ?? "Phone not available"}
                          </span>
                          <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">
                            {formatCapsuleTime(booking)}
                          </span>
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.16em] opacity-70">
                          {booking.status ?? "Pending"} / {booking.paymentStatus ?? "PENDING"}
                        </span>
                      </span>
                    </div>
                  );
                })}
                {!getStylistDateBookings(selectedStylist).length ? (
                  <div className="rounded-[1.25rem] border border-dashed border-white/15 bg-white/[0.04] p-5 text-sm text-white/55">
                    No bookings tracked for this stylist.
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-8 border border-ink/10 bg-white p-5 shadow-soft">
          <h1 className="font-display text-4xl font-semibold">Users and bookings</h1>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {usersWithBookings.map((user) => (
              <article key={user.name} className="border border-ink/10 bg-porcelain p-4">
                <h2 className="text-lg font-bold">{user.name}</h2>
                <div className="mt-3 grid gap-2">
                  {user.bookings.map((booking) => (
                    <div key={booking.id} className="bg-white p-3 text-sm">
                      <p className="font-semibold">{booking.stylistName ?? "Unassigned stylist"}</p>
                      <p className="text-ink/58">{formatBookingTime(booking)} · {booking.status ?? "Pending"}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
            {!usersWithBookings.length ? <p className="text-sm text-ink/55">No user bookings found.</p> : null}
          </div>
        </div>

        <div className="mt-8 overflow-hidden border border-ink/10 bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-ink/10 p-5">
            <div>
              <h1 className="font-display text-4xl font-semibold">Today's bookings</h1>
              <p className="mt-1 text-sm text-ink/55">Live booking records from the admin today endpoint.</p>
            </div>
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-porcelain">
              {todayBookings.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-[0.14em] text-ink/58">
                <tr>
                  {["id", "userId", "stylistId", "date", "startTime", "endTime", "serviceType", "status", "paymentStatus", "rewardUsed"].map((column) => (
                    <th key={column} className="whitespace-nowrap px-4 py-3 font-semibold">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {todayBookings.map((booking) => (
                  <tr key={booking.id} className="border-t border-ink/10 transition hover:bg-cream/45">
                    <td className="px-4 py-3">{booking.id}</td>
                    <td className="px-4 py-3">{booking.userId}</td>
                    <td className="px-4 py-3">{booking.stylistId}</td>
                    <td className="px-4 py-3">{booking.date}</td>
                    <td className="px-4 py-3">{booking.startTime}</td>
                    <td className="px-4 py-3">{booking.endTime}</td>
                    <td className="px-4 py-3">{booking.serviceType}</td>
                    <td className="px-4 py-3">{booking.status ?? "-"}</td>
                    <td className="px-4 py-3">{booking.paymentStatus ?? "PENDING"}</td>
                    <td className="px-4 py-3">{booking.rewardUsed ? "Yes" : "No"}</td>
                  </tr>
                ))}
                {!todayBookings.length ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-ink/55" colSpan={10}>
                      No bookings found for today.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 overflow-hidden border border-ink/10 bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-ink/10 p-5">
            <h1 className="font-display text-4xl font-semibold">Manage live appointments</h1>
            <span className="text-sm text-ink/55">{status === "loading" ? "Loading..." : "Connected"}</span>
          </div>

          <div className="grid gap-8 p-5">
            <section className="overflow-hidden border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 bg-porcelain p-4">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Upcoming / ongoing events</h2>
                  <p className="mt-1 text-sm text-ink/55">Bookings stay here until payment is updated.</p>
                </div>
                <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-porcelain">
                  {upcomingBookings.length}
                </span>
              </div>
              <AppointmentTable
                bookings={upcomingBookings}
                emptyMessage="No unpaid or pending appointments found."
                status={status}
                onUpdate={updateBooking}
              />
            </section>

            <section className="overflow-hidden border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 bg-porcelain p-4">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Past bookings</h2>
                  <p className="mt-1 text-sm text-ink/55">Completed payment appointments move here automatically.</p>
                </div>
                <span className="rounded-full bg-moss px-3 py-1 text-xs font-semibold text-white">
                  {pastBookings.length}
                </span>
              </div>
              <AppointmentTable
                bookings={pastBookings}
                emptyMessage="No paid appointments yet."
                isPast
                status={status}
                onUpdate={updateBooking}
              />
            </section>

            <section className="overflow-hidden border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 bg-porcelain p-4">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Cancelled bookings</h2>
                  <p className="mt-1 text-sm text-ink/55">User-cancelled appointments are tracked separately.</p>
                </div>
                <span className="rounded-full bg-berry px-3 py-1 text-xs font-semibold text-white">
                  {cancelledBookings.length}
                </span>
              </div>
              <AppointmentTable
                bookings={cancelledBookings}
                emptyMessage="No cancelled bookings yet."
                isCancelled
                status={status}
                onUpdate={updateBooking}
              />
            </section>
          </div>
        </div>
        {message ? <p className="mt-4 text-sm leading-6 text-berry">{message}</p> : null}
      </section>
    </main>
  );
}
