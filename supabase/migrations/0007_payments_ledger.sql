-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0007: Payments, Webhooks, Dynamic Commissions, Payouts & Ledger
-- ============================================================================

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  gateway_code text not null check (gateway_code in ('demo', 'stripe', 'other')),
  external_payment_id text,
  status text not null default 'unpaid' check (
    status in ('unpaid', 'requires_action', 'processing', 'succeeded', 'failed', 'partially_refunded', 'refunded')
  ),
  currency_code text not null default 'USD' check (
    currency_code in ('USD', 'EUR', 'GBP', 'AED', 'SAR', 'EGP')
  ),
  gross_amount numeric(12, 4) not null check (gross_amount >= 0),
  processing_fee numeric(12, 4) not null default 0 check (processing_fee >= 0),
  idempotency_key text not null unique,
  is_demo_payment boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_payments_booking on public.payments(booking_id);
create index if not exists idx_payments_external on public.payments(gateway_code, external_payment_id);

create trigger trg_payments_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  transaction_type text not null check (transaction_type in ('charge', 'capture', 'refund', 'chargeback', 'fee')),
  amount numeric(12, 4) not null check (amount >= 0),
  currency_code text not null,
  status text not null check (status in ('pending', 'succeeded', 'failed')),
  external_reference text,
  failure_code text,
  failure_message text,
  created_at timestamptz not null default timezone('utc', now())
);

-- Webhook Idempotency Log (prevents processing the same webhook event twice)
create table if not exists public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  gateway_code text not null,
  external_event_id text not null,
  event_type text not null,
  signature_verified boolean not null default false,
  processing_status text not null default 'received' check (
    processing_status in ('received', 'processed', 'ignored', 'failed')
  ),
  payload jsonb not null default '{}'::jsonb,
  error_message text,
  processed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (gateway_code, external_event_id)
);

-- Dynamic Commission Rules (NO hardcoded percentages in application code)
create table if not exists public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  scope text not null check (
    scope in ('provider_agreement', 'service_category', 'booking_value_tier', 'platform_default')
  ),
  provider_id uuid references public.providers(id) on delete cascade,
  service_category text check (
    service_category is null or service_category in ('hotel', 'flight', 'car', 'tour', 'package')
  ),
  min_booking_amount numeric(12, 4) check (min_booking_amount is null or min_booking_amount >= 0),
  max_booking_amount numeric(12, 4) check (max_booking_amount is null or max_booking_amount >= 0),
  commission_type text not null check (commission_type in ('percentage', 'fixed')),
  commission_value numeric(12, 4) not null check (commission_value >= 0),
  priority integer not null default 100,
  is_active boolean not null default true,
  valid_from timestamptz not null default timezone('utc', now()),
  valid_until timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

-- Applied Commission Snapshot per Booking Item
create table if not exists public.booking_commissions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  booking_item_id uuid not null unique references public.booking_items(id) on delete restrict,
  provider_id uuid not null references public.providers(id) on delete restrict,
  commission_rule_id uuid references public.commission_rules(id) on delete set null,
  gross_item_amount numeric(12, 4) not null check (gross_item_amount >= 0),
  commission_amount numeric(12, 4) not null check (commission_amount >= 0),
  payment_fee_amount numeric(12, 4) not null default 0 check (payment_fee_amount >= 0),
  provider_net_amount numeric(12, 4) not null check (provider_net_amount >= 0),
  currency_code text not null,
  created_at timestamptz not null default timezone('utc', now())
);

-- Refunds
create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  payment_id uuid not null references public.payments(id) on delete restrict,
  requested_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  amount numeric(12, 4) not null check (amount > 0),
  currency_code text not null,
  refund_type text not null check (refund_type in ('full', 'partial')),
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'processing', 'succeeded', 'failed', 'rejected')
  ),
  reason text,
  external_refund_id text,
  processed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_refunds_updated_at
before update on public.refunds
for each row execute function public.set_updated_at();

-- Provider Running Balances per Currency
create table if not exists public.provider_balances (
  provider_id uuid not null references public.providers(id) on delete cascade,
  currency_code text not null,
  pending_amount numeric(14, 4) not null default 0,
  available_amount numeric(14, 4) not null default 0,
  paid_out_total numeric(14, 4) not null default 0,
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (provider_id, currency_code)
);

-- Provider Payout Requests & History
create table if not exists public.provider_payouts (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete restrict,
  amount numeric(14, 4) not null check (amount > 0),
  currency_code text not null,
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'processing', 'paid', 'rejected')
  ),
  payout_method text not null default 'bank_transfer',
  external_transfer_id text,
  requested_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  notes text,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_provider_payouts_updated_at
before update on public.provider_payouts
for each row execute function public.set_updated_at();

create table if not exists public.payout_items (
  id uuid primary key default gen_random_uuid(),
  payout_id uuid not null references public.provider_payouts(id) on delete cascade,
  booking_commission_id uuid not null unique references public.booking_commissions(id) on delete restrict,
  amount numeric(14, 4) not null check (amount >= 0)
);

-- Append-Only Financial Ledger (strict separation of Gross, Commission, Fee & Provider Net)
create table if not exists public.financial_ledger (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null check (
    entry_type in (
      'booking_gross_received',
      'platform_commission_earned',
      'payment_processing_fee',
      'provider_net_accrued',
      'refund_issued',
      'provider_payout_completed'
    )
  ),
  direction text not null check (direction in ('credit', 'debit')),
  booking_id uuid references public.bookings(id) on delete restrict,
  payment_id uuid references public.payments(id) on delete restrict,
  provider_id uuid references public.providers(id) on delete restrict,
  payout_id uuid references public.provider_payouts(id) on delete restrict,
  refund_id uuid references public.refunds(id) on delete restrict,
  amount numeric(14, 4) not null check (amount >= 0),
  currency_code text not null,
  description text not null,
  is_demo_entry boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_ledger_booking on public.financial_ledger(booking_id);
create index if not exists idx_ledger_provider on public.financial_ledger(provider_id);
create index if not exists idx_ledger_entry_type on public.financial_ledger(entry_type);

-- Seed initial configurable platform default commission rule (editable from Super Admin)
insert into public.commission_rules (
  name, scope, commission_type, commission_value, priority, is_active
) values (
  'Initial Platform Default Rule (Editable)',
  'platform_default',
  'percentage',
  12.0000,
  1000,
  true
) on conflict do nothing;