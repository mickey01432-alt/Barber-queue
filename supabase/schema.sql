-- ============================================
-- BarberQ — Production Database Schema
-- Supabase PostgreSQL with Real-time & RLS
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('customer', 'shop_owner', 'barber', 'super_admin')),
    full_name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    avatar_url TEXT,
    location_lat DOUBLE PRECISION,
    location_lng DOUBLE PRECISION,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SHOPS TABLE
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    cover_image_url TEXT,
    logo_url TEXT,
    rating NUMERIC(3, 2) DEFAULT 5.0,
    total_ratings INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'suspended', 'closed')),
    operating_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
    qr_code_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BARBERS TABLE
CREATE TABLE IF NOT EXISTS public.barbers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    rating NUMERIC(3, 2) DEFAULT 5.0,
    total_ratings INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE,
    is_on_break BOOLEAN DEFAULT FALSE,
    break_until TIMESTAMPTZ,
    is_on_leave BOOLEAN DEFAULT FALSE,
    leave_until TIMESTAMPTZ,
    specialties TEXT[] DEFAULT '{}',
    years_experience INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    duration_minutes INT NOT NULL DEFAULT 20,
    price INT NOT NULL DEFAULT 150,
    icon TEXT DEFAULT '✂️',
    is_active BOOLEAN DEFAULT TRUE,
    category TEXT DEFAULT 'haircut' CHECK (category IN ('haircut', 'beard', 'combo', 'wash', 'styling', 'other')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BARBER_SERVICES (Custom duration/price overrides)
CREATE TABLE IF NOT EXISTS public.barber_services (
    barber_id UUID REFERENCES public.barbers(id) ON DELETE CASCADE,
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
    custom_duration INT,
    custom_price INT,
    PRIMARY KEY (barber_id, service_id)
);

-- 6. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    booking_type TEXT NOT NULL CHECK (booking_type IN ('scheduled', 'queue', 'walkin')),
    status TEXT NOT NULL DEFAULT 'in_queue' CHECK (status IN ('pending', 'confirmed', 'in_queue', 'in_service', 'completed', 'cancelled', 'missed', 'no_show')),
    token_number INT NOT NULL,
    scheduled_at TIMESTAMPTZ,
    estimated_start TIMESTAMPTZ,
    actual_start TIMESTAMPTZ,
    actual_end TIMESTAMPTZ,
    source TEXT NOT NULL DEFAULT 'app' CHECK (source IN ('app', 'qr', 'walkin', 'web')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. QUEUE_ENTRIES TABLE (Live state per barber)
CREATE TABLE IF NOT EXISTS public.queue_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    position INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_service', 'completed', 'missed', 'cancelled')),
    estimated_wait_minutes INT NOT NULL DEFAULT 0,
    estimated_start_time TIMESTAMPTZ NOT NULL,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. BARBER_STATUS TABLE
CREATE TABLE IF NOT EXISTS public.barber_status (
    barber_id UUID PRIMARY KEY REFERENCES public.barbers(id) ON DELETE CASCADE,
    current_booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'serving', 'on_break', 'off_duty')),
    current_service_started_at TIMESTAMPTZ,
    break_started_at TIMESTAMPTZ,
    break_duration_minutes INT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. SERVICE_HISTORY TABLE (Haircut preferences & retention)
CREATE TABLE IF NOT EXISTS public.service_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    barber_id UUID REFERENCES public.barbers(id) ON DELETE SET NULL,
    service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
    duration_actual INT NOT NULL,
    price_paid INT NOT NULL,
    rating NUMERIC(2, 1),
    review TEXT,
    haircut_notes TEXT,
    photo_urls TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CUSTOMER_PREFERENCES TABLE (One-tap rebooking)
CREATE TABLE IF NOT EXISTS public.customer_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    preferred_barber_id UUID REFERENCES public.barbers(id) ON DELETE SET NULL,
    preferred_service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
    style_notes TEXT,
    last_visited TIMESTAMPTZ DEFAULT NOW()
);

-- 11. NOTIFICATIONS TABLE (WhatsApp & In-app)
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    channel TEXT NOT NULL DEFAULT 'both' CHECK (channel IN ('whatsapp', 'in_app', 'both')),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    delivered_at TIMESTAMPTZ
);

-- 12. MISSED_TOKENS TABLE
CREATE TABLE IF NOT EXISTS public.missed_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
    missed_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    resolution TEXT CHECK (resolution IN ('rescheduled', 'served_later', 'cancelled'))
);

-- 13. COMMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.commissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    rate_percentage NUMERIC(5, 2) NOT NULL DEFAULT 5.0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'collected', 'waived')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Real-time Publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.queue_entries;
ALTER PUBLICATION supabase_realtime ADD TABLE public.barber_status;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barber_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for Discovery
CREATE POLICY "Public shops are viewable by everyone" ON public.shops FOR SELECT USING (true);
CREATE POLICY "Barbers are viewable by everyone" ON public.barbers FOR SELECT USING (true);
CREATE POLICY "Services are viewable by everyone" ON public.services FOR SELECT USING (true);
CREATE POLICY "Queue entries are viewable by everyone" ON public.queue_entries FOR SELECT USING (true);
