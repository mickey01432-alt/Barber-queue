/* ============================================
   Mera Number — TypeScript Type Definitions
   ============================================ */

// ============================================
// User & Auth Types
// ============================================
export type UserRole = 'customer' | 'shop_owner' | 'barber' | 'super_admin';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string;
  email: string;
  avatar_url: string | null;
  location_lat: number | null;
  location_lng: number | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// Shop Types
// ============================================
export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  cover_image_url: string | null;
  logo_url: string | null;
  rating: number;
  total_ratings: number;
  status: ShopStatus;
  operating_hours: OperatingHours;
  qr_code_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ShopStatus = 'pending' | 'approved' | 'suspended' | 'closed';

export interface OperatingHours {
  [key: string]: { open: string; close: string; is_closed: boolean };
}

export interface ShopWithDistance extends Shop {
  distance_km: number;
  current_wait_minutes: number;
  active_barbers: number;
  queue_length: number;
}

// ============================================
// Barber Types
// ============================================
export interface Barber {
  id: string;
  user_id: string;
  shop_id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  rating: number;
  total_ratings: number;
  is_available: boolean;
  is_on_break: boolean;
  break_until: string | null;
  is_on_leave: boolean;
  leave_until: string | null;
  specialties: string[];
  years_experience: number;
  created_at: string;
  updated_at: string;
}

export interface BarberStatus {
  barber_id: string;
  current_booking_id: string | null;
  status: BarberCurrentStatus;
  current_service_started_at: string | null;
  break_started_at: string | null;
  break_duration_minutes: number | null;
  updated_at: string;
}

export type BarberCurrentStatus = 'idle' | 'serving' | 'on_break' | 'off_duty';

export interface BarberWithStatus extends Barber {
  barber_status: BarberStatus | null;
  queue_length: number;
  estimated_wait: number;
  services: Service[];
}

// ============================================
// Service Types
// ============================================
export interface Service {
  id: string;
  shop_id: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  icon: string;
  is_active: boolean;
  category: ServiceCategory;
  created_at: string;
}

export type ServiceCategory = 'haircut' | 'beard' | 'combo' | 'wash' | 'styling' | 'other';

export interface BarberService {
  barber_id: string;
  service_id: string;
  custom_duration: number | null;
  custom_price: number | null;
  service?: Service;
}

// ============================================
// Booking Types
// ============================================
export interface Booking {
  id: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  shop_id: string;
  barber_id: string;
  service_id: string;
  booking_type: BookingType;
  status: BookingStatus;
  token_number: number;
  scheduled_at: string | null;
  estimated_start: string | null;
  actual_start: string | null;
  actual_end: string | null;
  source: BookingSource;
  notes: string;
  created_at: string;
  updated_at: string;
  // Joined relations
  shop?: Shop;
  barber?: Barber;
  service?: Service;
  customer?: Profile;
}

export type BookingType = 'scheduled' | 'queue' | 'walkin';
export type BookingStatus = 'pending' | 'confirmed' | 'in_queue' | 'in_service' | 'completed' | 'cancelled' | 'missed' | 'no_show';
export type BookingSource = 'app' | 'qr' | 'walkin' | 'web';

// ============================================
// Queue Types
// ============================================
export interface QueueEntry {
  id: string;
  booking_id: string;
  barber_id: string;
  shop_id: string;
  position: number;
  status: QueueStatus;
  estimated_wait_minutes: number;
  estimated_start_time: string;
  joined_at: string;
  started_at: string | null;
  completed_at: string | null;
  updated_at: string;
  // Joined
  booking?: Booking;
  barber?: Barber;
}

export type QueueStatus = 'waiting' | 'in_service' | 'completed' | 'missed' | 'cancelled';

export interface QueueInfo {
  barber_id: string;
  barber_name: string;
  queue_length: number;
  estimated_wait_minutes: number;
  current_serving: QueueEntry | null;
  next_up: QueueEntry[];
  entries: QueueEntry[];
}

// ============================================
// ETA Types
// ============================================
export interface ETAResult {
  estimated_wait_minutes: number;
  estimated_start_time: string;
  customers_ahead: number;
  barber_name: string;
  service_name: string;
  recommended_departure: string | null;
  travel_time_minutes: number | null;
  is_next: boolean;
}

// ============================================
// Notification Types
// ============================================
export interface Notification {
  id: string;
  user_id: string;
  booking_id: string | null;
  type: NotificationType;
  channel: NotificationChannel;
  title: string;
  content: string;
  is_read: boolean;
  sent_at: string;
  delivered_at: string | null;
}

export type NotificationType =
  | 'booking_created'
  | 'queue_update'
  | 'eta_changed'
  | 'barber_break'
  | 'near_turn'
  | 'your_turn'
  | 'cancellation'
  | 'service_completed'
  | 'leave_affected';

export type NotificationChannel = 'whatsapp' | 'in_app' | 'both';

// ============================================
// Service History Types
// ============================================
export interface ServiceHistory {
  id: string;
  booking_id: string;
  customer_id: string;
  barber_id: string;
  service_id: string;
  duration_actual: number;
  price_paid: number;
  rating: number | null;
  review: string | null;
  haircut_notes: string | null;
  photo_urls: string[];
  created_at: string;
  // Joined
  barber?: Barber;
  service?: Service;
  shop?: Shop;
}

// ============================================
// Customer Preference Types
// ============================================
export interface CustomerPreference {
  id: string;
  customer_id: string;
  preferred_barber_id: string;
  preferred_service_id: string;
  style_notes: string;
  last_visited: string;
  barber?: Barber;
  service?: Service;
  shop?: Shop;
}

// ============================================
// Missed Token Types
// ============================================
export interface MissedToken {
  id: string;
  booking_id: string;
  barber_id: string;
  missed_at: string;
  resolved_at: string | null;
  resolution: MissedTokenResolution | null;
  booking?: Booking;
}

export type MissedTokenResolution = 'rescheduled' | 'served_later' | 'cancelled';

// ============================================
// Earnings Types
// ============================================
export interface ShopEarnings {
  id: string;
  shop_id: string;
  date: string;
  total_customers: number;
  completed_customers: number;
  no_show_customers: number;
  total_revenue: number;
  online_bookings: number;
  walkin_bookings: number;
  queue_bookings: number;
}

export interface BarberEarnings {
  barber_id: string;
  date: string;
  customers_served: number;
  total_revenue: number;
  avg_service_duration: number;
  services_breakdown: { [serviceId: string]: number };
}

// ============================================
// Dashboard Stat Types
// ============================================
export interface DashboardStats {
  total_customers: number;
  attended_customers: number;
  pending_appointments: number;
  no_show_customers: number;
  today_revenue: number;
  active_barbers: number;
  queue_length: number;
  avg_wait_time: number;
}

// ============================================
// Complaint Types
// ============================================
export interface Complaint {
  id: string;
  user_id: string;
  shop_id: string | null;
  barber_id: string | null;
  booking_id: string | null;
  subject: string;
  description: string;
  status: ComplaintStatus;
  resolution: string | null;
  created_at: string;
  resolved_at: string | null;
}

export type ComplaintStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

// ============================================
// Platform Config Types
// ============================================
export interface PlatformConfig {
  id: string;
  key: string;
  value: string;
  category: string;
  description: string;
  updated_at: string;
}

// ============================================
// Commission Types
// ============================================
export interface Commission {
  id: string;
  shop_id: string;
  booking_id: string;
  amount: number;
  rate_percentage: number;
  status: 'pending' | 'collected' | 'waived';
  created_at: string;
}

// ============================================
// Map / Geolocation Types
// ============================================
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface LocationInfo {
  coordinates: Coordinates;
  address: string;
  city: string;
}
