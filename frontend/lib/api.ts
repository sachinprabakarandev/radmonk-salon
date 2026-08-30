import type {
  AdminBooking,
  AdminBookingUpdatePayload,
  AdminStatistics,
  AuthResponse,
  Booking,
  BookingPayload,
  FeedbackPayload,
  LoginPayload,
  RegisterPayload,
  Reward,
  RewardSummary,
  Service,
  StylistLeaderboard,
  Stylist,
  UserProfile,
  UserRewardsResponse,
  UserSession
} from "./types";

const SPRING_API_URL =
  typeof window === "undefined"
    ? "http://backend:8081"
    : "http://localhost:8081";

const FASTAPI_URL = process.env.NEXT_PUBLIC_FASTAPI_URL ?? "http://localhost:8000";
const BOOKING_ENDPOINT = process.env.NEXT_PUBLIC_BOOKING_ENDPOINT ?? "/api/bookings";
const ADMIN_LOGIN_ENDPOINT = process.env.NEXT_PUBLIC_ADMIN_LOGIN_ENDPOINT ?? "/api/admin/login";
const ADMIN_BOOKINGS_ENDPOINT = process.env.NEXT_PUBLIC_ADMIN_BOOKINGS_ENDPOINT ?? "/api/bookings/admin/detailed";
const ADMIN_BOOKING_ACTION_ENDPOINT = process.env.NEXT_PUBLIC_ADMIN_BOOKING_ACTION_ENDPOINT ?? "/api/bookings";
const SERVICES_ENDPOINT = process.env.NEXT_PUBLIC_SERVICES_ENDPOINT ?? "/api/services";
const TOKEN_KEY = "salon.jwt";
const USER_SESSION_KEY = "salon.user";
const ADMIN_SESSION_KEY = "salon.admin";

function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function saveToken(response: AuthResponse) {
  const token = response.token ?? response.accessToken ?? response.jwt;
  if (token && typeof window !== "undefined") {
    window.localStorage.setItem(TOKEN_KEY, token);
  }
}

function emitAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("salon-auth-change"));
  }
}

function getUserSession(): UserSession | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(USER_SESSION_KEY);
  if (!value) return null;

  try {
    return JSON.parse(value) as UserSession;
  } catch {
    window.localStorage.removeItem(USER_SESSION_KEY);
    return null;
  }
}

function saveUserSession(response: AuthResponse, fallback?: Partial<UserSession>) {
  if (typeof window === "undefined") return;
  const session: UserSession = {
    id: response.id ?? fallback?.id,
    name: response.name ?? fallback?.name,
    email: response.email ?? fallback?.email,
    phone: response.phone ?? fallback?.phone,
    role: response.role ?? "USER"
  };

  window.localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session));
  saveToken(response);
  emitAuthChange();
}

function saveAdminSession(response: AuthResponse) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({
      id: response.id,
      name: response.name,
      email: response.email,
      role: response.role ?? "ADMIN"
    })
  );
  saveToken(response);
}

async function request<T>(baseUrl: string, path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as T;
    }
  }

  return (await response.text()) as T;
}

async function startChatSession(userId?: string) {
  if (!userId) return;
  try {
    await request<{ started: boolean }>(FASTAPI_URL, "/chat/session/start", {
      method: "POST",
      body: JSON.stringify({ user_id: userId })
    });
  } catch {
    // Login must still succeed if the chatbot service is unavailable.
  }
}

export const api = {
  async getServices(): Promise<Service[]> {
    const response = await request<Service[] | { services?: Service[]; data?: Service[]; content?: Service[]; items?: Service[] }>(
      SPRING_API_URL,
      SERVICES_ENDPOINT
    );

    if (Array.isArray(response)) return response;
    return response.services ?? response.data ?? response.content ?? response.items ?? [];
  },

  async getStylists(): Promise<Stylist[]> {
    return request<Stylist[]>(SPRING_API_URL, "/api/stylists");
  },

  async login(payload: LoginPayload) {
    const response = await request<AuthResponse>(SPRING_API_URL, "/api/user/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    let profile: UserProfile | null = null;

    if (response.id) {
      try {
        profile = await request<UserProfile>(SPRING_API_URL, `/api/user/${response.id}`);
      } catch {
        profile = null;
      }
    }

    saveUserSession(response, {
      name: profile?.name,
      email: profile?.email ?? payload.email,
      phone: profile?.phone
    });
    await startChatSession(response.id);
    return response;
  },

  async register(payload: RegisterPayload) {
    const response = await request<AuthResponse>(SPRING_API_URL, "/api/user/register", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        confirmPassword: payload.password
      })
    });
    saveUserSession(response, {
      name: payload.name,
      email: payload.email,
      phone: payload.phone
    });
    await startChatSession(response.id);
    return response;
  },

  getUserSession(): UserSession | null {
    return getUserSession();
  },

  async logout() {
    if (typeof window === "undefined") return;
    const user = getUserSession();

    try {
      if (user?.id) {
        await request<{ cleared_sessions: number }>(FASTAPI_URL, "/chat/logout", {
          method: "POST",
          body: JSON.stringify({ user_id: user.id })
        });
      }
    } catch {
      // Local logout must still succeed if the chatbot service is unavailable.
    } finally {
      window.localStorage.removeItem(USER_SESSION_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
      emitAuthChange();
    }
  },

  async createBooking(payload: BookingPayload) {
    return request<Booking>(SPRING_API_URL, BOOKING_ENDPOINT, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  async getUserProfile(userId: string) {
    return request<UserProfile>(SPRING_API_URL, `/api/user/${userId}`);
  },

  async getUserPoints(userId: string) {
    return request<number>(SPRING_API_URL, `/api/user/${userId}/points`);
  },

  async getUserRewards(userId: string) {
    return request<Reward[]>(SPRING_API_URL, `/api/user/${userId}/rewards`);
  },

  async getUserRewardSummary(userId: string) {
    return request<UserRewardsResponse>(SPRING_API_URL, `/api/user/${userId}/reward-summary`);
  },

  async redeemUserReward(userId: string, rewardId: string) {
    return request<Reward>(SPRING_API_URL, `/api/user/${userId}/redeem-reward/${rewardId}`, {
      method: "POST"
    });
  },

  async cancelBooking(bookingId: string) {
    return request<Booking>(SPRING_API_URL, `/api/bookings/${bookingId}/cancel`, {
      method: "PUT"
    });
  },

  async getUserBookings(userId: string) {
    return request<Booking[]>(SPRING_API_URL, `/api/bookings/user/${userId}`);
  },

  async getBookingsByStylist(stylistId: string) {
    return request<Booking[]>(SPRING_API_URL, `/api/bookings/stylist/${stylistId}`);
  },

  async getCurrentBookings(userId: string) {
    return request<Booking[]>(SPRING_API_URL, `/api/bookings/user/${userId}/current`);
  },

  async getBookingHistory(userId: string) {
    return request<Booking[]>(SPRING_API_URL, `/api/bookings/user/${userId}/history`);
  },

  async submitFeedback(payload: FeedbackPayload) {
    return request<string>(SPRING_API_URL, "/api/feedback", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  async getAvailableSlots(stylistId: string, date: string) {
    const query = new URLSearchParams({ stylistId, date });
    return request<string[]>(SPRING_API_URL, `/api/bookings/slots?${query.toString()}`);
  },

  async adminLogin(payload: LoginPayload) {
    const response = await request<AuthResponse>(SPRING_API_URL, ADMIN_LOGIN_ENDPOINT, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    saveAdminSession(response);
    return response;
  },

  async getAdminBookings() {
    return request<AdminBooking[]>(SPRING_API_URL, ADMIN_BOOKINGS_ENDPOINT);
  },

  async getAdminRawBookings() {
    return request<Booking[]>(SPRING_API_URL, "/api/bookings");
  },

  async getTodayAdminBookings() {
    return request<Booking[]>(SPRING_API_URL, "/api/admin/bookings/today");
  },

  async getAdminStatistics() {
    return request<AdminStatistics>(SPRING_API_URL, "/api/admin/statistics");
  },

  async getAdminLeaderboard() {
    return request<StylistLeaderboard[]>(SPRING_API_URL, "/api/admin/leaderboard");
  },

  async searchAdminUsers(name: string) {
    const query = new URLSearchParams({ name });
    return request<UserProfile[]>(SPRING_API_URL, `/api/admin/users/search?${query.toString()}`);
  },

  async getAdminStylists() {
    return request<Stylist[]>(SPRING_API_URL, "/api/stylists");
  },

  async getAdminSlots(stylistId: string, date: string) {
    const query = new URLSearchParams({ stylistId, date });
    return request<string[]>(SPRING_API_URL, `/api/bookings/slots?${query.toString()}`);
  },

  async completeAdminBooking(id: string) {
    return request<{ id?: string; status?: string }>(SPRING_API_URL, `${ADMIN_BOOKING_ACTION_ENDPOINT}/${id}/complete`, {
      method: "PUT"
    });
  },

  async updateAdminBooking(id: string, payload: AdminBookingUpdatePayload) {
    return request<Booking>(SPRING_API_URL, `/api/admin/booking/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  async askAssistant(query: string, userId?: string) {
    if (!userId) {
      throw new Error("Please login before using the AI assistant.");
    }

    const response = await request<{ response: string }>(FASTAPI_URL, "/chat", {
      method: "POST",
      body: JSON.stringify({ query, user_id: userId })
    });

    return response.response;
  },

  async resetAssistantMemory(userId?: string) {
    return startChatSession(userId);
  }
};

export const sampleStylists: Stylist[] = [
  {
    id: "demo-1",
    name: "Mira Kapoor",
    rating: 4.9,
    status: "Available",
    specialty: "Precision cuts",
    shiftStart: "10:00",
    shiftEnd: "18:00",
    image: "https://images.unsplash.com/photo-1499557354967-2b2d8910bcca?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "demo-2",
    name: "Anaya Rao",
    rating: 4.8,
    status: "Available",
    specialty: "Color artistry",
    shiftStart: "11:00",
    shiftEnd: "19:00",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "demo-3",
    name: "Dev Mehra",
    rating: 4.7,
    status: "Booked today",
    specialty: "Grooming rituals",
    shiftStart: "09:00",
    shiftEnd: "17:00",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80"
  }
];
