-- ============================================
-- Mera Number — Pilot Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor.
-- Note: Safe to re-run (uses fixed UUIDs + ON CONFLICT).
-- To link an owner/barber/admin account after signing up in Auth,
-- update shops.owner_id / barbers.user_id / profiles.role manually.
-- ============================================

INSERT INTO public.shops (
    id, name, slug, description, address, city, lat, lng,
    phone, email, rating, total_ratings, status, operating_hours, is_active
) VALUES
(
    '11111111-1111-4111-8111-111111111101',
    'Royal Cuts Salon',
    'royal-cuts-salon',
    'Premium grooming experience with expert barbers. Haircuts, beard styling, and spa services.',
    'Shop 12, MG Road, Indore',
    'Indore',
    22.7196, 75.8577,
    '+91 98765 43210',
    'royalcuts@email.com',
    4.6, 234, 'approved',
    '{"monday":{"open":"09:00","close":"21:00","is_closed":false},"tuesday":{"open":"09:00","close":"21:00","is_closed":false},"wednesday":{"open":"09:00","close":"21:00","is_closed":false},"thursday":{"open":"09:00","close":"21:00","is_closed":false},"friday":{"open":"09:00","close":"21:00","is_closed":false},"saturday":{"open":"08:00","close":"22:00","is_closed":false},"sunday":{"open":"10:00","close":"20:00","is_closed":false}}'::jsonb,
    TRUE
),
(
    '11111111-1111-4111-8111-111111111102',
    'Urban Barbershop',
    'urban-barbershop',
    'Modern urban barbershop specializing in fades, classic cuts, and beard art.',
    '45 Vijay Nagar, Indore',
    'Indore',
    22.7533, 75.8937,
    '+91 87654 32109',
    'urban@email.com',
    4.8, 456, 'approved',
    '{"monday":{"open":"10:00","close":"22:00","is_closed":false},"tuesday":{"open":"10:00","close":"22:00","is_closed":false},"wednesday":{"open":"10:00","close":"22:00","is_closed":false},"thursday":{"open":"10:00","close":"22:00","is_closed":false},"friday":{"open":"10:00","close":"22:00","is_closed":false},"saturday":{"open":"09:00","close":"23:00","is_closed":false},"sunday":{"open":"10:00","close":"20:00","is_closed":false}}'::jsonb,
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Pilot Barbers
INSERT INTO public.barbers (
    id, shop_id, display_name, bio, rating, total_ratings,
    is_available, specialties, years_experience
) VALUES
(
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Rajesh Kumar',
    'Senior stylist specializing in fades & classic cuts',
    4.9, 142, TRUE, ARRAY['Fade', 'Classic Cut', 'Beard Trim'], 8
),
(
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111101',
    'Amit Sharma',
    'Beard sculpting & modern grooming expert',
    4.7, 98, TRUE, ARRAY['Beard Art', 'Styling', 'Hair Wash'], 5
),
(
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'Vikram Patel',
    'Skin fades & precision razor lineups',
    4.8, 120, TRUE, ARRAY['Skin Fade', 'Lineup', 'Combo'], 6
)
ON CONFLICT (id) DO NOTHING;

-- Initial Barber Status rows
INSERT INTO public.barber_status (barber_id, status) VALUES
('22222222-2222-4222-8222-222222222201', 'idle'),
('22222222-2222-4222-8222-222222222202', 'idle'),
('22222222-2222-4222-8222-222222222203', 'idle')
ON CONFLICT (barber_id) DO NOTHING;

-- Pilot Services
INSERT INTO public.services (
    id, shop_id, name, description, duration_minutes, price, icon, category, is_active
) VALUES
(
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111101',
    'Haircut',
    'Classic or modern haircut tailored to your style',
    20, 150, '✂️', 'haircut', TRUE
),
(
    '33333333-3333-4333-8333-333333333302',
    '11111111-1111-4111-8111-111111111101',
    'Beard Trim',
    'Precision trim & lineup',
    15, 100, '🧔', 'beard', TRUE
),
(
    '33333333-3333-4333-8333-333333333303',
    '11111111-1111-4111-8111-111111111101',
    'Haircut + Beard',
    'Complete grooming combo',
    30, 220, '💈', 'combo', TRUE
),
(
    '33333333-3333-4333-8333-333333333304',
    '11111111-1111-4111-8111-111111111101',
    'Hair Wash & Styling',
    'Shampoo, conditioning & blow-dry styling',
    20, 120, '💧', 'wash', TRUE
),
(
    '33333333-3333-4333-8333-333333333305',
    '11111111-1111-4111-8111-111111111102',
    'Skin Fade',
    'Sharp zero fade with styling finish',
    25, 200, '✂️', 'haircut', TRUE
),
(
    '33333333-3333-4333-8333-333333333306',
    '11111111-1111-4111-8111-111111111102',
    'Fade + Beard Combo',
    'Full skin fade & sculpted beard',
    40, 320, '💈', 'combo', TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Example post-signup linking (uncomment and replace UUIDs after creating Auth users):
-- UPDATE public.profiles SET role = 'super_admin' WHERE email = 'your-admin@email.com';
-- UPDATE public.profiles SET role = 'shop_owner' WHERE email = 'owner@email.com';
-- UPDATE public.shops SET owner_id = (SELECT id FROM public.profiles WHERE email = 'owner@email.com') WHERE slug = 'royal-cuts-salon';
-- UPDATE public.barbers SET user_id = (SELECT id FROM public.profiles WHERE email = 'barber@email.com') WHERE id = '22222222-2222-4222-8222-222222222201';
