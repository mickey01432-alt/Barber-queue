'use client';

import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  calculateETA,
  calculateBreakRemaining,
} from '@/lib/eta-engine';
import {
  mockShops,
  mockBarbers,
  mockServices,
  mockQueueEntries,
} from '@/lib/mock-data';
import type {
  Shop,
  ShopWithDistance,
  BarberWithStatus,
  BarberStatus,
  Service,
  Booking,
  BookingType,
  BookingSource,
  QueueEntry,
} from '@/types';

function makeDefaultBarberStatus(barberId: string): BarberStatus {
  return {
    barber_id: barberId,
    current_booking_id: null,
    status: 'idle',
    current_service_started_at: null,
    break_started_at: null,
    break_duration_minutes: null,
    updated_at: new Date().toISOString(),
  };
}

function hydrateShopMetrics(
  shops: Shop[],
  barbers: { id: string; shop_id: string; is_available: boolean; is_on_leave: boolean }[],
  queueEntries: QueueEntry[]
): ShopWithDistance[] {
  return shops.map(shop => {
    const shopBarbers = barbers.filter(
      b => b.shop_id === shop.id && b.is_available && !b.is_on_leave
    );
    const activeEntries = queueEntries.filter(
      q => q.shop_id === shop.id && (q.status === 'waiting' || q.status === 'in_service')
    );
    const totalWait = activeEntries.reduce(
      (sum, q) => sum + (q.booking?.service?.duration_minutes ?? 20),
      0
    );
    const avgWait = shopBarbers.length > 0 ? Math.round(totalWait / shopBarbers.length) : totalWait;

    return {
      ...shop,
      distance_km: 1.0,
      current_wait_minutes: avgWait,
      active_barbers: shopBarbers.length,
      queue_length: activeEntries.length,
    };
  });
}

// ============================================
// Shops
// ============================================
export async function fetchApprovedShops(): Promise<ShopWithDistance[]> {
  if (!isSupabaseConfigured()) return mockShops;

  const supabase = createClient();
  const [{ data: shops, error }, { data: barbers }, { data: queueEntries }] = await Promise.all([
    supabase
      .from('shops')
      .select('*')
      .eq('status', 'approved')
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
    supabase.from('barbers').select('id, shop_id, is_available, is_on_leave'),
    supabase
      .from('queue_entries')
      .select('*, booking:bookings(*, service:services(*))')
      .in('status', ['waiting', 'in_service']),
  ]);

  if (error) throw error;
  return hydrateShopMetrics(
    (shops as Shop[]) ?? [],
    (barbers as { id: string; shop_id: string; is_available: boolean; is_on_leave: boolean }[]) ?? [],
    (queueEntries as QueueEntry[]) ?? []
  );
}

export async function fetchAllShops(): Promise<ShopWithDistance[]> {
  if (!isSupabaseConfigured()) return mockShops;

  const supabase = createClient();
  const [{ data: shops, error }, { data: barbers }, { data: queueEntries }] = await Promise.all([
    supabase.from('shops').select('*').order('created_at', { ascending: false }),
    supabase.from('barbers').select('id, shop_id, is_available, is_on_leave'),
    supabase
      .from('queue_entries')
      .select('*, booking:bookings(*, service:services(*))')
      .in('status', ['waiting', 'in_service']),
  ]);

  if (error) throw error;
  return hydrateShopMetrics(
    (shops as Shop[]) ?? [],
    (barbers as { id: string; shop_id: string; is_available: boolean; is_on_leave: boolean }[]) ?? [],
    (queueEntries as QueueEntry[]) ?? []
  );
}

export async function fetchShopBySlug(slug: string): Promise<ShopWithDistance | null> {
  if (!isSupabaseConfigured()) {
    return mockShops.find(s => s.slug === slug) ?? mockShops[0] ?? null;
  }

  const supabase = createClient();
  const { data: shop, error } = await supabase
    .from('shops')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !shop) return null;

  const [{ data: barbers }, { data: queueEntries }] = await Promise.all([
    supabase
      .from('barbers')
      .select('id, shop_id, is_available, is_on_leave')
      .eq('shop_id', shop.id),
    supabase
      .from('queue_entries')
      .select('*, booking:bookings(*, service:services(*))')
      .eq('shop_id', shop.id)
      .in('status', ['waiting', 'in_service']),
  ]);

  const [hydrated] = hydrateShopMetrics(
    [shop as Shop],
    (barbers as { id: string; shop_id: string; is_available: boolean; is_on_leave: boolean }[]) ?? [],
    (queueEntries as QueueEntry[]) ?? []
  );
  return hydrated;
}

export async function createShopRecord(
  input: Omit<Shop, 'id' | 'created_at' | 'updated_at' | 'rating' | 'total_ratings' | 'qr_code_url' | 'cover_image_url' | 'logo_url'>
): Promise<ShopWithDistance> {
  if (!isSupabaseConfigured()) {
    return {
      ...input,
      id: `shop-${Date.now()}`,
      cover_image_url: null,
      logo_url: null,
      rating: 0,
      total_ratings: 0,
      qr_code_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      distance_km: 0,
      current_wait_minutes: 0,
      active_barbers: 0,
      queue_length: 0,
    };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('shops')
    .insert({
      ...input,
      owner_id: input.owner_id === 'admin' ? user?.id ?? null : input.owner_id,
    })
    .select('*')
    .single();

  if (error) throw error;
  return {
    ...(data as Shop),
    distance_km: 0,
    current_wait_minutes: 0,
    active_barbers: 0,
    queue_length: 0,
  };
}

export async function updateShopRecord(
  shopId: string,
  updates: Partial<Shop>
): Promise<Shop | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = createClient();
  const { data, error } = await supabase
    .from('shops')
    .update(updates)
    .eq('id', shopId)
    .select('*')
    .single();

  if (error) throw error;
  return data as Shop;
}

// ============================================
// Barbers & Services
// ============================================
export async function fetchBarbersWithStatus(shopId: string): Promise<BarberWithStatus[]> {
  if (!isSupabaseConfigured()) {
    return mockBarbers.filter(b => b.shop_id === shopId);
  }

  const supabase = createClient();
  const [{ data: barbers, error }, { data: statuses }, { data: queueEntries }, { data: services }] =
    await Promise.all([
      supabase.from('barbers').select('*').eq('shop_id', shopId).order('created_at', { ascending: true }),
      supabase.from('barber_status').select('*'),
      supabase
        .from('queue_entries')
        .select('*, booking:bookings(*, service:services(*))')
        .eq('shop_id', shopId)
        .in('status', ['waiting', 'in_service'])
        .order('position', { ascending: true }),
      supabase.from('services').select('*').eq('shop_id', shopId).eq('is_active', true),
    ]);

  if (error) throw error;

  const statusMap = new Map<string, BarberStatus>();
  for (const s of (statuses as BarberStatus[]) ?? []) {
    statusMap.set(s.barber_id, s);
  }

  const allEntries = (queueEntries as QueueEntry[]) ?? [];
  const shopServices = (services as Service[]) ?? [];

  return ((barbers as BarberWithStatus[]) ?? []).map(barber => {
    const status = statusMap.get(barber.id) ?? makeDefaultBarberStatus(barber.id);
    const bEntries = allEntries.filter(q => q.barber_id === barber.id);
    const queueItems = bEntries.map(q => ({
      booking_id: q.booking_id,
      customer_name: q.booking?.customer_name ?? 'Customer',
      service_duration_minutes: q.booking?.service?.duration_minutes ?? 20,
      position: q.position,
      status: q.status,
      started_at: q.started_at,
    }));

    const breakRemaining = calculateBreakRemaining(
      status.break_started_at,
      status.break_duration_minutes
    );
    const nextPos = bEntries.reduce((max, q) => Math.max(max, q.position), 0) + 1;
    const eta = calculateETA(nextPos, queueItems, status, breakRemaining);

    return {
      ...barber,
      barber_status: status,
      queue_length: bEntries.filter(q => q.status === 'waiting').length,
      estimated_wait: eta.estimated_wait_minutes,
      services: shopServices,
    };
  });
}

export async function fetchShopServices(shopId: string): Promise<Service[]> {
  if (!isSupabaseConfigured()) {
    return mockServices.filter(s => s.shop_id === shopId);
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('shop_id', shopId)
    .eq('is_active', true)
    .order('price', { ascending: true });

  if (error) throw error;
  return (data as Service[]) ?? [];
}

// ============================================
// Queue & Bookings
// ============================================
export async function fetchQueueEntriesForShop(shopId: string): Promise<QueueEntry[]> {
  if (!isSupabaseConfigured()) {
    return mockQueueEntries.filter(q => q.shop_id === shopId);
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('queue_entries')
    .select('*, booking:bookings(*, service:services(*), barber:barbers(*))')
    .eq('shop_id', shopId)
    .in('status', ['waiting', 'in_service'])
    .order('position', { ascending: true });

  if (error) throw error;
  return (data as QueueEntry[]) ?? [];
}

export async function fetchQueueEntriesForBarber(barberId: string): Promise<QueueEntry[]> {
  if (!isSupabaseConfigured()) {
    return mockQueueEntries.filter(q => q.barber_id === barberId);
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('queue_entries')
    .select('*, booking:bookings(*, service:services(*))')
    .eq('barber_id', barberId)
    .in('status', ['waiting', 'in_service'])
    .order('position', { ascending: true });

  if (error) throw error;
  return (data as QueueEntry[]) ?? [];
}

export interface CreateBookingResult {
  booking: Booking;
  queue_entry: QueueEntry | null;
  estimated_wait_minutes: number;
  token_number: number;
}

export async function createBookingViaRPC(params: {
  shopId: string;
  barberId: string;
  serviceId: string;
  customerName: string;
  customerPhone: string;
  bookingType: BookingType;
  source: BookingSource;
  scheduledAt?: string | null;
  notes?: string | null;
}): Promise<CreateBookingResult> {
  if (!isSupabaseConfigured()) {
    const token = Math.floor(Math.random() * 800) + 100;
    const now = new Date().toISOString();
    const booking: Booking = {
      id: `booking-${Date.now()}`,
      customer_id: null,
      customer_name: params.customerName,
      customer_phone: params.customerPhone,
      shop_id: params.shopId,
      barber_id: params.barberId,
      service_id: params.serviceId,
      booking_type: params.bookingType,
      status: params.bookingType === 'scheduled' ? 'confirmed' : 'in_queue',
      token_number: token,
      scheduled_at: params.scheduledAt ?? null,
      estimated_start: now,
      actual_start: null,
      actual_end: null,
      source: params.source,
      notes: params.notes ?? '',
      created_at: now,
      updated_at: now,
    };
    const queueEntry: QueueEntry | null =
      params.bookingType === 'scheduled'
        ? null
        : {
            id: `queue-${Date.now()}`,
            booking_id: booking.id,
            barber_id: params.barberId,
            shop_id: params.shopId,
            position: 1,
            status: 'waiting',
            estimated_wait_minutes: 20,
            estimated_start_time: new Date(Date.now() + 20 * 60000).toISOString(),
            joined_at: now,
            started_at: null,
            completed_at: null,
            updated_at: now,
            booking,
          };
    return {
      booking,
      queue_entry: queueEntry,
      estimated_wait_minutes: 20,
      token_number: token,
    };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc('create_queue_booking', {
    p_shop_id: params.shopId,
    p_barber_id: params.barberId,
    p_service_id: params.serviceId,
    p_customer_name: params.customerName,
    p_customer_phone: params.customerPhone,
    p_booking_type: params.bookingType,
    p_source: params.source,
    p_scheduled_at: params.scheduledAt ?? null,
    p_notes: params.notes ?? null,
  });

  if (error) throw error;
  return data as CreateBookingResult;
}

export async function fetchCustomerActiveAndPastBookings() {
  if (!isSupabaseConfigured()) {
    return { active: [] as Booking[], queuePeers: mockQueueEntries, past: [] as Booking[] };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { active: [] as Booking[], queuePeers: [] as QueueEntry[], past: [] as Booking[] };
  }

  const { data: bookings, error } = await supabase
    .from('bookings')
    .select('*, shop:shops(*), barber:barbers(*), service:services(*)')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const list = (bookings as Booking[]) ?? [];
  const active = list.filter(b =>
    ['pending', 'confirmed', 'in_queue', 'in_service'].includes(b.status)
  );
  const past = list.filter(b =>
    ['completed', 'cancelled', 'missed', 'no_show'].includes(b.status)
  );

  let queuePeers: QueueEntry[] = [];
  const activeBarberId = active.find(b => b.booking_type !== 'scheduled')?.barber_id;
  if (activeBarberId) {
    queuePeers = await fetchQueueEntriesForBarber(activeBarberId);
  }

  return { active, queuePeers, past };
}

export async function startServingEntry(entry: QueueEntry): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const now = new Date().toISOString();

  await Promise.all([
    supabase
      .from('queue_entries')
      .update({ status: 'in_service', started_at: now })
      .eq('id', entry.id),
    supabase
      .from('bookings')
      .update({ status: 'in_service', actual_start: now })
      .eq('id', entry.booking_id),
    supabase
      .from('barber_status')
      .upsert({
        barber_id: entry.barber_id,
        current_booking_id: entry.booking_id,
        status: 'serving',
        current_service_started_at: now,
      }),
  ]);
}

export async function completeServingEntry(entry: QueueEntry): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const now = new Date().toISOString();

  await Promise.all([
    supabase
      .from('queue_entries')
      .update({ status: 'completed', completed_at: now })
      .eq('id', entry.id),
    supabase
      .from('bookings')
      .update({ status: 'completed', actual_end: now })
      .eq('id', entry.booking_id),
    supabase
      .from('barber_status')
      .upsert({
        barber_id: entry.barber_id,
        current_booking_id: null,
        status: 'idle',
        current_service_started_at: null,
      }),
  ]);
}

export async function skipQueueEntry(entry: QueueEntry): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();

  await Promise.all([
    supabase.from('queue_entries').update({ status: 'missed' }).eq('id', entry.id),
    supabase.from('bookings').update({ status: 'missed' }).eq('id', entry.booking_id),
    supabase.from('missed_tokens').insert({
      booking_id: entry.booking_id,
      barber_id: entry.barber_id,
    }),
    supabase.from('barber_status').upsert({
      barber_id: entry.barber_id,
      current_booking_id: null,
      status: 'idle',
      current_service_started_at: null,
    }),
  ]);
}

export async function cancelBookingRecord(bookingId: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();

  await Promise.all([
    supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId),
    supabase.from('queue_entries').update({ status: 'cancelled' }).eq('booking_id', bookingId),
  ]);
}

export async function toggleBarberBreakRecord(
  barberId: string,
  isOnBreak: boolean,
  durationMinutes = 15
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const now = new Date();
  const breakUntil = isOnBreak
    ? new Date(now.getTime() + durationMinutes * 60000).toISOString()
    : null;

  await Promise.all([
    supabase
      .from('barbers')
      .update({ is_on_break: isOnBreak, break_until: breakUntil })
      .eq('id', barberId),
    supabase.from('barber_status').upsert({
      barber_id: barberId,
      status: isOnBreak ? 'on_break' : 'idle',
      break_started_at: isOnBreak ? now.toISOString() : null,
      break_duration_minutes: isOnBreak ? durationMinutes : null,
    }),
  ]);
}

// ============================================
// Realtime Subscription Helper
// ============================================
export function subscribeToQueueChanges(
  filter: { shopId?: string; barberId?: string },
  onChange: () => void
): () => void {
  if (!isSupabaseConfigured()) return () => {};

  const supabase = createClient();
  const channelName = `queue-${filter.barberId || filter.shopId || 'all'}-${Date.now()}`;
  const pgFilter = filter.barberId
    ? `barber_id=eq.${filter.barberId}`
    : filter.shopId
      ? `shop_id=eq.${filter.shopId}`
      : undefined;

  const channel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'queue_entries',
        ...(pgFilter ? { filter: pgFilter } : {}),
      },
      onChange
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'barber_status',
        ...(filter.barberId ? { filter: `barber_id=eq.${filter.barberId}` } : {}),
      },
      onChange
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ============================================
// P1 — Barber & Service CRUD
// ============================================
export async function createBarberRecord(params: {
  shopId: string;
  displayName: string;
  specialty?: string;
  bio?: string;
  yearsExperience?: number;
}): Promise<BarberWithStatus> {
  const now = new Date().toISOString();
  const specialties = params.specialty?.trim()
    ? params.specialty.split(',').map(s => s.trim()).filter(Boolean)
    : ['Haircut', 'Beard Styling'];

  if (!isSupabaseConfigured()) {
    const id = `barber-${Date.now()}`;
    return {
      id,
      user_id: '',
      shop_id: params.shopId,
      display_name: params.displayName,
      avatar_url: null,
      bio: params.bio || 'Professional stylist & barber',
      rating: 5.0,
      total_ratings: 0,
      is_available: true,
      is_on_break: false,
      break_until: null,
      is_on_leave: false,
      leave_until: null,
      specialties,
      years_experience: params.yearsExperience ?? 3,
      created_at: now,
      updated_at: now,
      barber_status: makeDefaultBarberStatus(id),
      queue_length: 0,
      estimated_wait: 0,
      services: [],
    };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('barbers')
    .insert({
      shop_id: params.shopId,
      display_name: params.displayName.trim(),
      bio: params.bio || 'Professional stylist & barber',
      specialties,
      years_experience: params.yearsExperience ?? 3,
      is_available: true,
    })
    .select('*')
    .single();

  if (error) throw error;
  await supabase.from('barber_status').upsert({
    barber_id: data.id,
    status: 'idle',
  });

  return {
    ...(data as BarberWithStatus),
    barber_status: makeDefaultBarberStatus(data.id),
    queue_length: 0,
    estimated_wait: 0,
    services: [],
  };
}

export async function deleteBarberRecord(barberId: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const { error } = await supabase.from('barbers').delete().eq('id', barberId);
  if (error) throw error;
}

export async function setBarberLeaveRecord(
  barberId: string,
  leaveDate: string | null
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const isOnLeave = Boolean(leaveDate);
  const leaveUntil = leaveDate ? new Date(`${leaveDate}T23:59:59`).toISOString() : null;

  const { error } = await supabase
    .from('barbers')
    .update({ is_on_leave: isOnLeave, leave_until: leaveUntil })
    .eq('id', barberId);

  if (error) throw error;

  await supabase.from('barber_status').upsert({
    barber_id: barberId,
    status: isOnLeave ? 'off_duty' : 'idle',
  });
}

export async function createServiceRecord(params: {
  shopId: string;
  name: string;
  price: number;
  durationMinutes: number;
  category: Service['category'];
  description?: string;
  icon?: string;
}): Promise<Service> {
  const icon =
    params.icon ??
    (params.category === 'haircut'
      ? '✂️'
      : params.category === 'beard'
        ? '🧔'
        : params.category === 'wash'
          ? '💧'
          : '💈');

  if (!isSupabaseConfigured()) {
    return {
      id: `service-${Date.now()}`,
      shop_id: params.shopId,
      name: params.name,
      description: params.description || 'Custom shop service',
      duration_minutes: params.durationMinutes,
      price: params.price,
      icon,
      is_active: true,
      category: params.category,
      created_at: new Date().toISOString(),
    };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('services')
    .insert({
      shop_id: params.shopId,
      name: params.name.trim(),
      description: params.description || 'Custom shop service',
      duration_minutes: params.durationMinutes,
      price: params.price,
      icon,
      category: params.category,
      is_active: true,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as Service;
}

export async function fetchAllShopServices(shopId: string): Promise<Service[]> {
  if (!isSupabaseConfigured()) {
    return mockServices.filter(s => s.shop_id === shopId);
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data as Service[]) ?? [];
}

export async function updateServiceRecord(
  serviceId: string,
  updates: Partial<Service>
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const { error } = await supabase.from('services').update(updates).eq('id', serviceId);
  if (error) throw error;
}

export async function deleteServiceRecord(serviceId: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const { error } = await supabase.from('services').delete().eq('id', serviceId);
  if (error) throw error;
}

// ============================================
// P1 — Barber Permissions (Access Control)
// ============================================
export async function fetchBarberPermissionsForShop(
  shopId: string
): Promise<Record<string, Record<string, boolean>>> {
  if (!isSupabaseConfigured()) return {};
  const supabase = createClient();
  const { data, error } = await supabase
    .from('barber_permissions')
    .select('barber_id, permissions')
    .eq('shop_id', shopId);
  if (error) throw error;

  const map: Record<string, Record<string, boolean>> = {};
  for (const row of data ?? []) {
    map[row.barber_id] = (row.permissions as Record<string, boolean>) ?? {};
  }
  return map;
}

export async function saveBarberPermissionsForShop(
  shopId: string,
  permMap: Record<string, Record<string, boolean>>
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const rows = Object.entries(permMap).map(([barber_id, permissions]) => ({
    barber_id,
    shop_id: shopId,
    permissions,
  }));
  if (rows.length === 0) return;

  const { error } = await supabase
    .from('barber_permissions')
    .upsert(rows, { onConflict: 'barber_id' });
  if (error) throw error;
}

// ============================================
// P1 — Bookings, Appointments & Analytics Queries
// ============================================
export async function fetchShopBookings(shopId: string): Promise<Booking[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('bookings')
    .select('*, barber:barbers(*), service:services(*)')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data as Booking[]) ?? [];
}

export async function fetchBarberBookings(barberId: string): Promise<Booking[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('bookings')
    .select('*, service:services(*)')
    .eq('barber_id', barberId)
    .order('created_at', { ascending: false })
    .limit(150);
  if (error) throw error;
  return (data as Booking[]) ?? [];
}

export async function updateBookingStatusRecord(
  bookingId: string,
  status: Booking['status']
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const { error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId);
  if (error) throw error;
}

export async function fetchAllBarbersAdmin(): Promise<
  (BarberWithStatus & { shop?: { name: string } | null })[]
> {
  if (!isSupabaseConfigured()) {
    return mockBarbers.map(b => ({
      ...b,
      shop: { name: mockShops.find(s => s.id === b.shop_id)?.name ?? 'Royal Cuts Salon' },
    }));
  }
  const supabase = createClient();
  const { data, error } = await supabase
    .from('barbers')
    .select('*, shop:shops(name)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data as (BarberWithStatus & { shop?: { name: string } | null })[]) ?? []).map(b => ({
    ...b,
    barber_status: null,
    queue_length: 0,
    estimated_wait: 0,
    services: [],
  }));
}

export async function fetchAllBookingsAdmin(): Promise<Booking[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('bookings')
    .select('*, shop:shops(name), barber:barbers(display_name), service:services(name, price)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data as Booking[]) ?? [];
}

export async function fetchAllCustomersAdmin(): Promise<
  { id: string; full_name: string; phone: string | null; email: string | null; role: string; created_at: string }[]
> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, phone, email, role, created_at')
    .eq('role', 'customer')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}

// ============================================
// P1 — Customer Profile, History & Notifications
// ============================================
export async function updateUserProfileRecord(
  userId: string,
  updates: { full_name: string; phone: string }
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: updates.full_name.trim(),
      phone: updates.phone.trim() || null,
    })
    .eq('id', userId);
  if (error) throw error;
}

export async function fetchCustomerCompletedBookings(): Promise<Booking[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('bookings')
    .select('*, shop:shops(name, slug), barber:barbers(display_name), service:services(name, price, duration_minutes)')
    .eq('customer_id', user.id)
    .eq('status', 'completed')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as Booking[]) ?? [];
}

export async function fetchUserNotifications(): Promise<
  { id: string; type: string; title: string; content: string; is_read: boolean; sent_at: string }[]
> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('notifications')
    .select('id, type, title, content, is_read, sent_at')
    .eq('user_id', user.id)
    .order('sent_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data ?? [];
}

export async function markNotificationReadRecord(notificationId: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId);
}

// ============================================
// Admin Analytics — Commissions
// ============================================
export interface AdminCommissionRecord {
  id: string;
  shop_id: string;
  booking_id: string;
  amount: number;
  rate_percentage: number;
  status: 'pending' | 'collected' | 'waived';
  created_at: string;
}

export async function fetchCommissionsAdmin(): Promise<AdminCommissionRecord[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('commissions')
    .select('id, shop_id, booking_id, amount, rate_percentage, status, created_at')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data as AdminCommissionRecord[]) ?? [];
}

export async function fetchAdminAnalyticsSnapshot() {
  if (!isSupabaseConfigured()) {
    return {
      shops: mockShops,
      barbers: mockBarbers,
      bookings: [] as Booking[],
      customers: [] as { id: string; full_name: string; phone: string | null; email: string | null; role: string; created_at: string }[],
      commissions: [] as AdminCommissionRecord[],
    };
  }

  const [shops, barbers, bookings, customers, commissions] = await Promise.all([
    fetchAllShops(),
    fetchAllBarbersAdmin(),
    fetchAllBookingsAdmin(),
    fetchAllCustomersAdmin(),
    fetchCommissionsAdmin().catch(() => [] as AdminCommissionRecord[]),
  ]);

  return { shops, barbers, bookings, customers, commissions };
}
