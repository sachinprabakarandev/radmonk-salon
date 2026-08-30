export type Stylist = {
  id?: string;
  name: string;
  age?: number;
  address?: string;
  phone?: string;
  gender?: string;
  rating?: number;
  shiftStart?: string;
  shiftEnd?: string;
  status?: string;
  specialty?: string;
  image?: string;
  feedbacks?: StylistFeedback[];
};

export type StylistFeedback = {
  id?: string;
  bookingId?: string;
  userId?: string;
  comment?: string;
  rating?: number;
  createdAt?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = LoginPayload & {
  name: string;
  phone: string;
};

export type BookingPayload = {
  userId: string;
  stylistId: string;
  date: string;
  startTime: string;
  endTime: string;
  serviceType: string;

  rewardId?: string;
  rewardName?: string;
};

export type Booking = BookingPayload & {
  id: string;
  status?: string;
  createdAt?: string;
  paymentStatus?: string;
  addOns?: string[];
  rewardUsed?: boolean;
  feedbackGiven?: boolean;
};

export type Service = {
  id?: string;
  serviceId?: string;
  serviceName?: string;
  name?: string;
  title?: string;
  serviceType?: string;
  description?: string;
  detail?: string;
  price?: number | string;
  amount?: number | string;
  cost?: number | string;
  subservices?: SubService[] | Record<string, SubService>;
  subServices?: SubService[] | Record<string, SubService>;
  sub_services?: SubService[] | Record<string, SubService>;
  options?: SubService[] | Record<string, SubService>;
  variants?: SubService[] | Record<string, SubService>;
  children?: SubService[] | Record<string, SubService>;
  [key: string]: unknown;
};

export type SubService =
  | string
  | {
      id?: string;
      subServiceId?: string;
      serviceId?: string;
      subserviceId?: string;
      name?: string;
      title?: string;
      serviceName?: string;
      subServiceName?: string;
      subserviceName?: string;
      description?: string;
      detail?: string;
      price?: number | string;
      amount?: number | string;
      cost?: number | string;
      durationMinutes?: number;
      active?: boolean;
      [key: string]: unknown;
    };

export type Reward = {
  id: string;
  userId?: string;
  type?: string;
  status?: string;
  createdAt?: string;
};

export type RewardSummary = {
  rewardId: string;
  rewardName: string;
  description?: string;
  pointsRequired: number;
  eligible: boolean;
};

export type UserRewardsResponse = {
  loyaltyPoints: number;
  rewardsOwnedCount: number;
  ownedRewards: Reward[];
  availableRewards: RewardSummary[];
};

export type UserProfile = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  loyaltyPoints?: number;
  [key: string]: unknown;
};

export type FeedbackPayload = {
  bookingId: string;
  userId: string;
  stylistId: string;
  comment: string;
  rating: number;
};

export type AdminBookingUpdatePayload = {
  paymentStatus: string;
  addOns: string[];
  rewardUsed: boolean;
};

export type AuthResponse = {
  token?: string;
  accessToken?: string;
  jwt?: string;
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
};

export type UserSession = {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
};

export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
};

export type AdminBooking = {
  id: string;
  userId?: string;
  stylistId?: string;
  userName?: string;
  userPhone?: string;
  stylistName?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  serviceType?: string;
  paymentStatus?: string;
  addOns?: string[];
  rewardUsed?: boolean;
  feedbackGiven?: boolean;
};

export type StylistLeaderboard = {
  rank: number;
  stylistId?: string;
  stylistName?: string;
  customersAttended: number;
  rating: number;
};

export type StylistStats = {
  stylistId?: string;
  stylistName?: string;
  weeklyCustomers: number;
  monthlyCustomers: number;
  yearlyCustomers: number;
};

export type AdminStatistics = {
  weeklyBookings: number;
  monthlyBookings: number;
  yearlyBookings: number;
  stylistStats: StylistStats[];
};
