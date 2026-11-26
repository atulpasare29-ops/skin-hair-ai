import type { Pagination, Product } from "@/lib/types";

// ---------- Auth / User ----------

export interface AuthUser {
  id: number;
  name: string | null;
  email: string | null;
  address: string | null;
  phone: string | null;
  gender: string | null;
  age: string | number | null;
  dob: string | null;
  profile_image: string | null;
  skin_type: string | null;
  hair_type: string | null;
  is_blocked?: boolean | number;
  is_admin?: boolean | number;
  reward_points: number;
  created_at?: string;
  updated_at?: string;
}

export interface LoginOtpResponse {
  status: boolean;
  status_code?: number;
  message: string;
  /** Returned in debug mode only. */
  otp?: number | string;
}

export interface VerifyOtpResponse {
  message: string;
  access_token: string;
  token_type: string;
  user_id: number;
}

export interface DashboardPayload {
  user: {
    id: number;
    name: string | null;
    age: number | null;
    gender: string | null;
    email: string | null;
    created_at: string;
  } | null;
  treatments: {
    id: number;
    title: string;
    video_url: string | null;
    cover_image: string | null;
    category_name: string;
    category_slug: string;
  }[];
}

export interface ProfileSummary {
  name: string | null;
  address: string | null;
  member_from: string;
}

export interface Address {
  id: number;
  user_id: number;
  label: string;
  phone: string | null;
  address_line1: string;
  address_line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  country: string;
  pincode: string;
  is_default: boolean | number;
}

export interface Medicine {
  name?: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
}

export interface Prescription {
  id: number;
  consultation_id?: number | null;
  doctor_name?: string | null;
  clinic_name?: string | null;
  diagnosis?: string | null;
  notes?: string | null;
  prescribed_at?: string | null;
  attachment?: string | null;
  medicines?: Medicine[];
}

// ---------- Rewards / Recommendations ----------

export interface RewardTransaction {
  id: number;
  points?: number;
  type?: string;
  description?: string | null;
  created_at?: string;
}

export interface RewardsPayload {
  reward_points: number;
  rewards: RewardTransaction[];
}

export interface ApplyRewardsResult {
  ok: boolean;
  redeem_points: number;
  discount: number;
}

export interface StoredRecommendationsPayload {
  data: unknown[];
}

export interface UserRecommendationGroup {
  type: "skin" | "hair" | "weight";
  scan_id?: number | null;
  product_ids?: number[];
  recommended_products?: AnalysisProduct[];
  meta?: Record<string, unknown> | null;
  updated_at?: string;
}

export interface ProductRecommendationsPayload {
  user: { id: number; name: string | null; phone: string | null };
  skin: UserRecommendationGroup | null;
  hair: UserRecommendationGroup | null;
  weight: UserRecommendationGroup | null;
}

// ---------- Cart / Checkout / Orders / Wishlist ----------

export interface CartItemInput {
  product_id: number;
  quantity: number;
}

export interface CheckoutOrderData {
  id: number;
  shipping_charge: number;
  subtotal: number;
  redeem_points: number;
  discount: number;
  total_amount: number;
  currency: string;
  razorpay_order_id: string;
}

export interface RazorpayOrderPayload {
  ok?: boolean;
  message?: string;
  order?: CheckoutOrderData;
  razorpay?: {
    key_id: string;
    amount: number;
    currency: string;
    receipt: string;
  };
}

export interface RazorpayVerifyPayload {
  ok?: boolean;
  status?: boolean;
  message?: string;
  [key: string]: unknown;
}

export interface ShippingRatePayload {
  ok?: boolean;
  shipping_charge?: number;
  charge?: number;
  weight_kg?: number;
  box_size?: string;
  [key: string]: unknown;
}

export interface OrderItem {
  id: number;
  product_id: number;
  name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Order {
  id: number;
  status: string;
  payment_status: string;
  subtotal: number;
  shipping_charge: number;
  total_amount: number;
  currency: string;
  razorpay_order_id: string | null;
  razorpay_payment_id?: string | null;
  delivery_provider?: string | null;
  delivery_status?: string | null;
  shiprocket_order_id?: string | number | null;
  shiprocket_shipment_id?: string | number | null;
  shiprocket_awb_code?: string | null;
  shiprocket_tracking_url?: string | null;
  created_at: string;
  updated_at: string;
  customer: { name: string; email: string; phone: string };
  shipping_address: {
    address1: string;
    address2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  items: OrderItem[];
}

export interface WishlistPayload {
  current_page: number;
  data: Product[];
  last_page: number;
  per_page: number;
  total: number;
}

// ---------- Consultations / Appointments ----------

export interface ConsultationInput {
  user_id?: number;
  consultation_type?: string;
  consultation_category?: string;
  appointment_date?: string;
  appointment_time?: string;
  skin_type?: string;
  concern_type?: string;
  duration_of_problem?: string;
  treatment_history?: string;
  treatment_id?: number;
  skin_photo?: File | null;
}

export interface Consultation {
  id: number;
  status?: string;
  payment_status?: string;
  consultation_type?: string;
  consultation_category?: string;
  appointment_date?: string;
  appointment_time?: string;
  [key: string]: unknown;
}

export interface AppointmentsPayload {
  upcoming_appointments: Consultation[];
  past_appointments: Consultation[];
}

/** `payment` object returned by /consultations/book and /payment/order. */
export interface ConsultationPayment {
  enabled?: boolean;
  error?: boolean;
  message?: string;
  razorpay_key_id?: string;
  currency?: string;
  amount_paise?: number;
  /** Total payable = consultation fee + treatment fee. */
  amount_inr?: number;
  consultation_fee_inr?: number;
  treatment_fee_inr?: number;
  treatment_name?: string | null;
  razorpay_order_id?: string;
}

/** Response of POST /consultations/book. */
export interface BookConsultationPayload {
  ok?: boolean;
  message?: string;
  consultation?: Consultation;
  payment?: ConsultationPayment;
}

/** Response of POST /consultations/payment/order. */
export interface PaymentOrderPayload {
  ok?: boolean;
  message?: string;
  consultation_id?: number;
  payment?: ConsultationPayment;
}

/** Response of POST /consultations/payment/verify. */
export interface PaymentVerifyPayload {
  ok?: boolean;
  message?: string;
  consultation_id?: number;
  status?: string;
  payment_status?: string | null;
}

// ---------- Analyzer / Reports ----------

export interface AnalysisIssue {
  name: string;
  ui_score?: number;
  severity?: number;
  level?: string;
}

export interface AnalysisConcern {
  name: string;
  score?: number;
  level?: string;
}

export interface AnalysisProduct {
  id: number;
  name?: string;
  slug?: string | null;
  price?: number | null;
  original_price?: number | null;
  discount_price?: number | null;
  discount_percentage?: number | null;
  image_url?: string | null;
  description?: string | null;
}

export interface AnalysisTreatment {
  id: number;
  title?: string;
  type?: string | null;
  description?: string | null;
  cover_image_url?: string | null;
  price?: number | null;
  video_url?: string | null;
  embed_url?: string | null;
}

export interface AnalysisRoutine {
  product_name?: string;
  name?: string;
  frequency?: string | null;
  slot?: string | null;
  instructions?: string | null;
  description?: string | null;
}

export interface AnalysisResult {
  ok?: boolean;
  demo?: boolean;
  type?: "skin" | "hair";
  task_id?: string;
  task_status?: string;
  scan_id?: number | null;
  status?: string;
  message?: string | null;
  skin_type?: string | null;
  hair_condition?: string | null;
  image_url?: string | null;
  /** Per-concern severity — 0 = best, 100 = worst. */
  scores?: Record<string, number>;
  /** PerfectCorp native scores (higher = healthier); present in some payloads. */
  ui_scores?: Record<string, number>;
  top_concerns?: AnalysisConcern[];
  issues?: AnalysisIssue[];
  /** 0–100, higher = healthier. */
  overall_score?: number | null;
  skin_age?: number | null;
  confidence?: string | null;
  mask_urls?: Record<string, string[]>;
  recommended_products?: AnalysisProduct[];
  recommended_treatments?: AnalysisTreatment[];
  recommended_products_label?: string | null;
  recommended_treatments_label?: string | null;
  routines?: AnalysisRoutine[];
  results?: unknown;
  recommendations?: unknown;
  [key: string]: unknown;
}

export interface AnalysisReport {
  id: number;
  type?: "skin" | "hair";
  created_at?: string;
  [key: string]: unknown;
}

// ---------- Notifications ----------

export interface Notification {
  id: number;
  title?: string;
  message?: string;
  read_at?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface NotificationsPayload {
  unread_count: number;
  data: {
    current_page: number;
    data: Notification[];
    last_page: number;
    per_page: number;
    total: number;
  };
}

// ---------- Routine Tracker ----------

export interface RoutineDay {
  date: string;
  day_name: string;
  day_number: number;
  is_today: boolean;
  is_past: boolean;
  is_future: boolean;
}

export interface RoutineProgressStats {
  total: number;
  completed: number;
  percentage: number;
  daily?: Record<string, { total: number; completed: number; percentage: number }>;
  streak?: number;
}

export interface RoutineTrackersPayload {
  today: string;
  week_start: string;
  week_end: string;
  days: RoutineDay[];
  trackers: unknown[];
  weekly_progress: RoutineProgressStats;
}

export interface RoutineProductsPayload {
  morning: unknown[];
  evening: unknown[];
  default: unknown[];
}

export interface RoutineLogsPayload {
  logs: Record<string, string>;
}

export interface WeeklyProgressPayload {
  week_start: string;
  week_end: string;
  progress: RoutineProgressStats;
}

// ---------- Chatbot ----------

export interface ChatReply {
  reply: string;
  timestamp: string;
  session_id?: string;
}

export interface ChatHistoryPayload {
  messages?: unknown[];
  data?: unknown[];
  [key: string]: unknown;
}

// ---------- Misc ----------

export interface HealthPayload {
  ok: boolean;
  message: string;
}

export type { Pagination };
