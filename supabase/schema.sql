-- ============================================
-- Mera Number — Production Database Schema
-- Supabase PostgreSQL with Real-time, RPC & RLS
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'shop_owner', 'barber', 'super_admin')),
    full_name TEXT NOT NULL,
    phone TEXT UNIQUE,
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
    owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL DEFAULT 0,
    lng DOUBLE PRECISION NOT NULL DEFAULT 0,
    phone TEXT NOT NULL,
    email TEXT,
    cover_image_url TEXT,
    logo_url TEXT,
    rating NUMERIC(3, 2) DEFAULT 5.0,
    total_ratings INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'suspended', 'closed')),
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

-- 14. BARBER_PERMISSIONS TABLE (Access Control persistence)
CREATE TABLE IF NOT EXISTS public.barber_permissions (
    barber_id UUID PRIMARY KEY REFERENCES public.barbers(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Performance Indexes
-- ============================================
CREATE INDEX IF NOT EXISTS idx_shops_slug ON public.shops(slug);
CREATE INDEX IF NOT EXISTS idx_shops_owner ON public.shops(owner_id);
CREATE INDEX IF NOT EXISTS idx_shops_status ON public.shops(status);
CREATE INDEX IF NOT EXISTS idx_barbers_shop ON public.barbers(shop_id);
CREATE INDEX IF NOT EXISTS idx_barbers_user ON public.barbers(user_id);
CREATE INDEX IF NOT EXISTS idx_services_shop ON public.services(shop_id);
CREATE INDEX IF NOT EXISTS idx_bookings_shop_created ON public.bookings(shop_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_barber_status ON public.bookings(barber_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_queue_barber_status_pos ON public.queue_entries(barber_id, status, position);
CREATE INDEX IF NOT EXISTS idx_queue_shop_status ON public.queue_entries(shop_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- ============================================
-- Updated-At Trigger
-- ============================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'profiles', 'shops', 'barbers', 'bookings',
        'queue_entries', 'barber_status', 'barber_permissions'
    ] LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated_at ON public.%I', tbl, tbl);
        EXECUTE format(
            'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()',
            tbl, tbl
        );
    END LOOP;
END;
$$;

-- ============================================
-- Auto-create profile (+ shop / barber row) on auth.users signup
-- Never allows self-assigning super_admin
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    requested_role TEXT;
    safe_role TEXT;
    safe_phone TEXT;
    safe_name TEXT;
    v_shop_name TEXT;
    v_shop_address TEXT;
    v_shop_city TEXT;
    v_shop_phone TEXT;
    v_shop_desc TEXT;
    v_shop_slug TEXT;
    v_default_hours JSONB;
    v_barber_shop_id UUID;
    v_barber_specialties TEXT[];
    v_barber_exp INT;
    v_new_barber_id UUID;
BEGIN
    requested_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'customer');
    IF requested_role IN ('customer', 'shop_owner', 'barber') THEN
        safe_role := requested_role;
    ELSE
        safe_role := 'customer';
    END IF;

    safe_name := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
        split_part(COALESCE(NEW.email, 'user'), '@', 1)
    );

    safe_phone := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), '');
    -- Avoid failing Auth signup if a test phone number is reused across roles
    IF safe_phone IS NOT NULL AND EXISTS (SELECT 1 FROM public.profiles WHERE phone = safe_phone) THEN
        safe_phone := NULL;
    END IF;

    INSERT INTO public.profiles (id, role, full_name, phone, email)
    VALUES (NEW.id, safe_role, safe_name, safe_phone, NEW.email)
    ON CONFLICT (id) DO NOTHING;

    -- Auto-create Shop record for shop_owner signups
    IF safe_role = 'shop_owner' THEN
        v_shop_name := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'shop_name', '')), '');
        IF v_shop_name IS NOT NULL THEN
            v_shop_address := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'shop_address'), ''), 'Address pending');
            v_shop_city := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'shop_city'), ''), 'City pending');
            v_shop_phone := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'shop_phone'), ''), COALESCE(safe_phone, 'Not provided'));
            v_shop_desc := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'shop_description', '')), '');
            v_shop_slug := TRIM(BOTH '-' FROM regexp_replace(LOWER(v_shop_name), '[^a-z0-9]+', '-', 'g'));
            IF v_shop_slug = '' THEN
                v_shop_slug := 'shop';
            END IF;
            IF EXISTS (SELECT 1 FROM public.shops WHERE slug = v_shop_slug) THEN
                v_shop_slug := v_shop_slug || '-' || substr(replace(NEW.id::text, '-', ''), 1, 6);
            END IF;

            v_default_hours := '{
                "monday":{"open":"09:00","close":"21:00","is_closed":false},
                "tuesday":{"open":"09:00","close":"21:00","is_closed":false},
                "wednesday":{"open":"09:00","close":"21:00","is_closed":false},
                "thursday":{"open":"09:00","close":"21:00","is_closed":false},
                "friday":{"open":"09:00","close":"21:00","is_closed":false},
                "saturday":{"open":"09:00","close":"21:00","is_closed":false},
                "sunday":{"open":"10:00","close":"20:00","is_closed":false}
            }'::jsonb;

            INSERT INTO public.shops (
                owner_id, name, slug, description, address, city, phone, email,
                status, operating_hours, is_active
            ) VALUES (
                NEW.id, v_shop_name, v_shop_slug, v_shop_desc, v_shop_address, v_shop_city,
                v_shop_phone, NEW.email, 'pending', v_default_hours, TRUE
            );
        END IF;
    END IF;

    -- Auto-create Barber + barber_status record for barber signups
    IF safe_role = 'barber' THEN
        BEGIN
            v_barber_shop_id := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'shop_id', '')), '')::UUID;
        EXCEPTION WHEN invalid_text_representation THEN
            v_barber_shop_id := NULL;
        END;

        IF v_barber_shop_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.shops WHERE id = v_barber_shop_id) THEN
            v_barber_specialties := ARRAY(
                SELECT TRIM(x)
                FROM unnest(string_to_array(COALESCE(NEW.raw_user_meta_data ->> 'specialties', 'Haircut, Beard Trim'), ',')) AS x
                WHERE TRIM(x) <> ''
            );
            IF array_length(v_barber_specialties, 1) IS NULL THEN
                v_barber_specialties := ARRAY['Haircut', 'Beard Trim'];
            END IF;

            BEGIN
                v_barber_exp := GREATEST(0, COALESCE((NEW.raw_user_meta_data ->> 'years_experience')::INT, 1));
            EXCEPTION WHEN invalid_text_representation THEN
                v_barber_exp := 1;
            END;

            INSERT INTO public.barbers (
                user_id, shop_id, display_name, bio, specialties, years_experience, is_available
            ) VALUES (
                NEW.id, v_barber_shop_id, safe_name,
                'Professional barber & stylist', v_barber_specialties, v_barber_exp, TRUE
            )
            RETURNING id INTO v_new_barber_id;

            INSERT INTO public.barber_status (barber_id, status)
            VALUES (v_new_barber_id, 'idle')
            ON CONFLICT (barber_id) DO NOTHING;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- RLS Helper Functions (non-recursive)
-- ============================================
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE(public.get_my_role() = 'super_admin', FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_shop_owner(p_shop_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.shops
        WHERE id = p_shop_id AND owner_id = auth.uid()
    ) OR public.is_super_admin();
$$;

CREATE OR REPLACE FUNCTION public.is_barber_in_shop(p_shop_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.barbers
        WHERE shop_id = p_shop_id AND user_id = auth.uid()
    ) OR public.is_shop_owner(p_shop_id);
$$;

CREATE OR REPLACE FUNCTION public.is_barber_self(p_barber_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.barbers b
        WHERE b.id = p_barber_id
          AND (b.user_id = auth.uid() OR public.is_shop_owner(b.shop_id))
    );
$$;

-- ============================================
-- Atomic Queue / Appointment Booking RPC
-- Works for anonymous QR scans & logged-in users
-- ============================================
CREATE OR REPLACE FUNCTION public.create_queue_booking(
    p_shop_id UUID,
    p_barber_id UUID,
    p_service_id UUID,
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_booking_type TEXT DEFAULT 'queue',
    p_source TEXT DEFAULT 'qr',
    p_scheduled_at TIMESTAMPTZ DEFAULT NULL,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_service_duration INT;
    v_next_token INT;
    v_next_position INT;
    v_wait_minutes INT;
    v_est_start TIMESTAMPTZ;
    v_booking public.bookings;
    v_queue public.queue_entries;
    v_status TEXT;
BEGIN
    IF p_booking_type NOT IN ('queue', 'scheduled', 'walkin') THEN
        RAISE EXCEPTION 'Invalid booking type';
    END IF;
    IF p_source NOT IN ('app', 'qr', 'walkin', 'web') THEN
        RAISE EXCEPTION 'Invalid booking source';
    END IF;

    -- Validate shop/barber/service relationship
    SELECT duration_minutes INTO v_service_duration
    FROM public.services
    WHERE id = p_service_id AND shop_id = p_shop_id AND is_active = TRUE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Service not found or inactive for this shop';
    END IF;

    PERFORM 1 FROM public.barbers
    WHERE id = p_barber_id AND shop_id = p_shop_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Barber not found for this shop';
    END IF;

    PERFORM 1 FROM public.shops
    WHERE id = p_shop_id AND status = 'approved' AND is_active = TRUE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Shop is not accepting bookings right now';
    END IF;

    -- Daily sequential token number per shop (starts at 101)
    SELECT COALESCE(MAX(token_number), 100) + 1
    INTO v_next_token
    FROM public.bookings
    WHERE shop_id = p_shop_id
      AND created_at >= date_trunc('day', NOW());

    IF p_booking_type = 'scheduled' THEN
        v_status := 'confirmed';
        v_est_start := COALESCE(p_scheduled_at, NOW());
        v_wait_minutes := 0;
    ELSE
        v_status := 'in_queue';

        SELECT COALESCE(MAX(position), 0) + 1
        INTO v_next_position
        FROM public.queue_entries
        WHERE barber_id = p_barber_id
          AND status IN ('waiting', 'in_service');

        SELECT COALESCE(SUM(COALESCE(s.duration_minutes, 20)), 0)
        INTO v_wait_minutes
        FROM public.queue_entries qe
        JOIN public.bookings b ON b.id = qe.booking_id
        JOIN public.services s ON s.id = b.service_id
        WHERE qe.barber_id = p_barber_id
          AND qe.status IN ('waiting', 'in_service');

        v_est_start := NOW() + make_interval(mins => v_wait_minutes);
    END IF;

    INSERT INTO public.bookings (
        customer_id, customer_name, customer_phone,
        shop_id, barber_id, service_id,
        booking_type, status, token_number,
        scheduled_at, estimated_start, source, notes
    ) VALUES (
        auth.uid(), TRIM(p_customer_name), TRIM(p_customer_phone),
        p_shop_id, p_barber_id, p_service_id,
        p_booking_type, v_status, v_next_token,
        p_scheduled_at, v_est_start, p_source, p_notes
    )
    RETURNING * INTO v_booking;

    IF p_booking_type <> 'scheduled' THEN
        INSERT INTO public.queue_entries (
            booking_id, barber_id, shop_id,
            position, status, estimated_wait_minutes, estimated_start_time
        ) VALUES (
            v_booking.id, p_barber_id, p_shop_id,
            v_next_position, 'waiting', v_wait_minutes, v_est_start
        )
        RETURNING * INTO v_queue;
    END IF;

    RETURN jsonb_build_object(
        'booking', to_jsonb(v_booking),
        'queue_entry', to_jsonb(v_queue),
        'estimated_wait_minutes', v_wait_minutes,
        'token_number', v_next_token
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_queue_booking TO anon, authenticated;

-- ============================================
-- Real-time Publication (idempotent)
-- ============================================
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['bookings', 'queue_entries', 'barber_status', 'notifications'] LOOP
        BEGIN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
        EXCEPTION WHEN duplicate_object THEN
            NULL;
        END;
    END LOOP;
END;
$$;

-- ============================================
-- Table Grants (Required for Supabase 2025/2026+)
-- Row-Level Security policies below still enforce
-- strict per-user & per-role access.
-- ============================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public discovery reads (anon + signed-in)
GRANT SELECT ON public.shops, public.barbers, public.services,
    public.barber_services, public.queue_entries, public.barber_status
    TO anon, authenticated;

-- Authenticated reads & writes (filtered strictly by RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON
    public.profiles, public.shops, public.barbers, public.services,
    public.barber_services, public.bookings, public.queue_entries,
    public.barber_status, public.service_history, public.customer_preferences,
    public.notifications, public.missed_tokens, public.commissions,
    public.barber_permissions
    TO authenticated;

-- ============================================
-- Enable Row Level Security on ALL 14 tables
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barber_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barber_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missed_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barber_permissions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies (idempotent drops before create)
-- ============================================

-- PROFILES
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (id = auth.uid())
    WITH CHECK (id = auth.uid() AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()));

DROP POLICY IF EXISTS "Super admin manages profiles" ON public.profiles;
CREATE POLICY "Super admin manages profiles" ON public.profiles
    FOR ALL USING (public.is_super_admin());

-- SHOPS
DROP POLICY IF EXISTS "Public shops are viewable by everyone" ON public.shops;
CREATE POLICY "Public shops are viewable by everyone" ON public.shops
    FOR SELECT USING (status = 'approved' OR owner_id = auth.uid() OR public.is_super_admin() OR public.is_barber_in_shop(id));

DROP POLICY IF EXISTS "Owners can create shops" ON public.shops;
CREATE POLICY "Owners can create shops" ON public.shops
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND (owner_id = auth.uid() OR public.is_super_admin()));

DROP POLICY IF EXISTS "Owners and admins can update shops" ON public.shops;
CREATE POLICY "Owners and admins can update shops" ON public.shops
    FOR UPDATE USING (owner_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Admins can delete shops" ON public.shops;
CREATE POLICY "Admins can delete shops" ON public.shops
    FOR DELETE USING (public.is_super_admin());

-- BARBERS
DROP POLICY IF EXISTS "Barbers are viewable by everyone" ON public.barbers;
CREATE POLICY "Barbers are viewable by everyone" ON public.barbers
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners manage shop barbers" ON public.barbers;
CREATE POLICY "Owners manage shop barbers" ON public.barbers
    FOR ALL USING (public.is_shop_owner(shop_id));

DROP POLICY IF EXISTS "Barbers update own availability" ON public.barbers;
CREATE POLICY "Barbers update own availability" ON public.barbers
    FOR UPDATE USING (user_id = auth.uid());

-- SERVICES
DROP POLICY IF EXISTS "Services are viewable by everyone" ON public.services;
CREATE POLICY "Services are viewable by everyone" ON public.services
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners manage shop services" ON public.services;
CREATE POLICY "Owners manage shop services" ON public.services
    FOR ALL USING (public.is_shop_owner(shop_id));

-- BARBER_SERVICES
DROP POLICY IF EXISTS "Barber services viewable by everyone" ON public.barber_services;
CREATE POLICY "Barber services viewable by everyone" ON public.barber_services
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners manage barber services" ON public.barber_services;
CREATE POLICY "Owners manage barber services" ON public.barber_services
    FOR ALL USING (public.is_barber_self(barber_id));

-- BOOKINGS
DROP POLICY IF EXISTS "Bookings viewable by owner barber customer admin" ON public.bookings;
CREATE POLICY "Bookings viewable by owner barber customer admin" ON public.bookings
    FOR SELECT USING (
        customer_id = auth.uid()
        OR public.is_barber_in_shop(shop_id)
        OR public.is_super_admin()
    );

DROP POLICY IF EXISTS "Staff and customers create bookings" ON public.bookings;
CREATE POLICY "Staff and customers create bookings" ON public.bookings
    FOR INSERT WITH CHECK (
        customer_id = auth.uid()
        OR public.is_barber_in_shop(shop_id)
        OR public.is_super_admin()
    );

DROP POLICY IF EXISTS "Staff update bookings and customers cancel own" ON public.bookings;
CREATE POLICY "Staff update bookings and customers cancel own" ON public.bookings
    FOR UPDATE USING (
        customer_id = auth.uid()
        OR public.is_barber_in_shop(shop_id)
        OR public.is_super_admin()
    );

-- QUEUE_ENTRIES
DROP POLICY IF EXISTS "Queue entries are viewable by everyone" ON public.queue_entries;
CREATE POLICY "Queue entries are viewable by everyone" ON public.queue_entries
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Staff manage queue entries" ON public.queue_entries;
CREATE POLICY "Staff manage queue entries" ON public.queue_entries
    FOR ALL USING (public.is_barber_in_shop(shop_id) OR public.is_super_admin());

DROP POLICY IF EXISTS "Customer cancels own queue entry" ON public.queue_entries;
CREATE POLICY "Customer cancels own queue entry" ON public.queue_entries
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.id = booking_id AND b.customer_id = auth.uid()
        )
    );

-- BARBER_STATUS
DROP POLICY IF EXISTS "Barber status viewable by everyone" ON public.barber_status;
CREATE POLICY "Barber status viewable by everyone" ON public.barber_status
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Barbers and owners manage barber status" ON public.barber_status;
CREATE POLICY "Barbers and owners manage barber status" ON public.barber_status
    FOR ALL USING (public.is_barber_self(barber_id) OR public.is_super_admin());

-- SERVICE_HISTORY
DROP POLICY IF EXISTS "Service history viewable by customer or shop" ON public.service_history;
CREATE POLICY "Service history viewable by customer or shop" ON public.service_history
    FOR SELECT USING (
        customer_id = auth.uid()
        OR public.is_barber_self(barber_id)
        OR public.is_super_admin()
    );

DROP POLICY IF EXISTS "Staff insert service history" ON public.service_history;
CREATE POLICY "Staff insert service history" ON public.service_history
    FOR INSERT WITH CHECK (public.is_barber_self(barber_id) OR public.is_super_admin());

-- CUSTOMER_PREFERENCES
DROP POLICY IF EXISTS "Customers manage own preferences" ON public.customer_preferences;
CREATE POLICY "Customers manage own preferences" ON public.customer_preferences
    FOR ALL USING (customer_id = auth.uid() OR public.is_super_admin());

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications" ON public.notifications
    FOR SELECT USING (user_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Users mark own notifications read" ON public.notifications;
CREATE POLICY "Users mark own notifications read" ON public.notifications
    FOR UPDATE USING (user_id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "Admins and owners send notifications" ON public.notifications;
CREATE POLICY "Admins and owners send notifications" ON public.notifications
    FOR INSERT WITH CHECK (public.get_my_role() IN ('shop_owner', 'barber', 'super_admin'));

-- MISSED_TOKENS
DROP POLICY IF EXISTS "Staff manage missed tokens" ON public.missed_tokens;
CREATE POLICY "Staff manage missed tokens" ON public.missed_tokens
    FOR ALL USING (public.is_barber_self(barber_id) OR public.is_super_admin());

-- COMMISSIONS
DROP POLICY IF EXISTS "Owners and admins view commissions" ON public.commissions;
CREATE POLICY "Owners and admins view commissions" ON public.commissions
    FOR SELECT USING (public.is_shop_owner(shop_id) OR public.is_super_admin());

DROP POLICY IF EXISTS "Admins manage commissions" ON public.commissions;
CREATE POLICY "Admins manage commissions" ON public.commissions
    FOR ALL USING (public.is_super_admin());

-- BARBER_PERMISSIONS
DROP POLICY IF EXISTS "Barbers view own permissions and owners manage" ON public.barber_permissions;
CREATE POLICY "Barbers view own permissions and owners manage" ON public.barber_permissions
    FOR SELECT USING (public.is_barber_self(barber_id) OR public.is_super_admin());

DROP POLICY IF EXISTS "Owners manage barber permissions" ON public.barber_permissions;
CREATE POLICY "Owners manage barber permissions" ON public.barber_permissions
    FOR ALL USING (public.is_shop_owner(shop_id) OR public.is_super_admin());
