-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0008: Reviews, Wishlists, Notifications, Support, CMS & Audit Logs
-- ============================================================================

-- Verified Reviews (must link to an eligible booking)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  provider_id uuid not null references public.providers(id) on delete cascade,
  service_category text not null check (service_category in ('hotel', 'flight', 'car', 'tour', 'package')),
  reference_service_id uuid not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  title text,
  comment text not null,
  images jsonb not null default '[]'::jsonb,
  moderation_status text not null default 'pending' check (
    moderation_status in ('pending', 'approved', 'rejected', 'hidden')
  ),
  provider_response text,
  provider_responded_at timestamptz,
  is_demo_review boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (booking_id, reference_service_id)
);

create trigger trg_reviews_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

-- Wishlists
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null default 'Saved',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  service_category text not null check (service_category in ('hotel', 'car', 'tour', 'package', 'destination')),
  reference_service_id uuid not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (wishlist_id, service_category, reference_service_id)
);

-- Notifications (In-App + Email/SMS dispatch tracking)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel text not null default 'in_app' check (channel in ('in_app', 'email', 'sms', 'whatsapp')),
  event_type text not null,
  title text not null,
  body text not null,
  action_url text,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user on public.notifications(user_id, read_at);

-- Customer Support Tickets
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  booking_id uuid references public.bookings(id) on delete set null,
  provider_id uuid references public.providers(id) on delete set null,
  assigned_admin_id uuid references public.profiles(id) on delete set null,
  category text not null check (
    category in ('booking', 'payment', 'refund', 'provider_issue', 'account', 'general')
  ),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'open' check (
    status in ('open', 'in_progress', 'waiting_customer', 'escalated_provider', 'resolved', 'closed')
  ),
  subject text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_support_tickets_updated_at
before update on public.support_tickets
for each row execute function public.set_updated_at();

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_user_id uuid not null references public.profiles(id) on delete restrict,
  body text not null,
  is_internal_note boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

-- Coupons & Promotions
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12, 4) not null check (discount_value > 0),
  currency_code text default 'USD',
  min_booking_amount numeric(12, 4) not null default 0 check (min_booking_amount >= 0),
  max_uses integer,
  used_count integer not null default 0 check (used_count >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

-- Homepage CMS Sections
create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title_en text,
  title_ar text,
  subtitle_en text,
  subtitle_ar text,
  payload jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Integration Configurations (NO raw secrets stored in frontend-readable rows)
create table if not exists public.integration_configs (
  id uuid primary key default gen_random_uuid(),
  integration_type text not null check (
    integration_type in ('flight_api', 'hotel_supplier', 'payment_gateway', 'maps', 'email', 'sms')
  ),
  provider_code text not null unique,
  mode text not null default 'sandbox' check (mode in ('demo', 'sandbox', 'production')),
  is_enabled boolean not null default false,
  public_config jsonb not null default '{}'::jsonb,
  secret_env_key_ref text,
  last_health_check_at timestamptz,
  health_status text not null default 'unknown' check (health_status in ('healthy', 'degraded', 'down', 'unknown')),
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Platform Global Settings
create table if not exists public.platform_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  description text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Immutable Audit Logs for Sensitive Operations
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_state jsonb,
  after_state jsonb,
  ip_address text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_audit_logs_entity on public.audit_logs(entity_type, entity_id);
create index if not exists idx_audit_logs_actor on public.audit_logs(actor_user_id);