-- ============================================================================
-- MERIDIA Global Travel Marketplace
-- Migration 0009: Row Level Security (RLS) Policies & Data Isolation
-- ============================================================================

-- Enable RLS across all tables
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.addresses enable row level security;

alter table public.providers enable row level security;
alter table public.provider_users enable row level security;
alter table public.provider_documents enable row level security;
alter table public.provider_verifications enable row level security;
alter table public.provider_subscription_plans enable row level security;
alter table public.provider_subscriptions enable row level security;

alter table public.countries enable row level security;
alter table public.cities enable row level security;
alter table public.destinations enable row level security;
alter table public.destination_translations enable row level security;
alter table public.exchange_rates enable row level security;

alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.rooms enable row level security;
alter table public.room_availability enable row level security;
alter table public.rental_locations enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.vehicle_availability enable row level security;
alter table public.tours enable row level security;
alter table public.tour_images enable row level security;
alter table public.tour_schedules enable row level security;
alter table public.flight_searches enable row level security;
alter table public.flight_offers enable row level security;
alter table public.flight_segments enable row level security;

alter table public.travel_packages enable row level security;
alter table public.package_items enable row level security;
alter table public.trips enable row level security;
alter table public.trip_items enable row level security;

alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.inventory_holds enable row level security;
alter table public.booking_events enable row level security;
alter table public.booking_guests enable row level security;
alter table public.booking_documents enable row level security;

alter table public.payments enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.commission_rules enable row level security;
alter table public.booking_commissions enable row level security;
alter table public.refunds enable row level security;
alter table public.provider_balances enable row level security;
alter table public.provider_payouts enable row level security;
alter table public.payout_items enable row level security;
alter table public.financial_ledger enable row level security;

alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;
alter table public.coupons enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.integration_configs enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_logs enable row level security;

-- -------------------------
-- 1. IDENTITY & PROFILES
-- -------------------------
create policy "Users can view own profile or admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Users can read own roles"
  on public.user_roles for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins manage roles table"
  on public.roles for all
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

-- -------------------------
-- 2. PUBLIC CATALOG READS
-- -------------------------
create policy "Public read active countries"
  on public.countries for select
  using (is_active = true or public.is_admin());

create policy "Public read active cities"
  on public.cities for select
  using (is_active = true or public.is_admin());

create policy "Public read active destinations"
  on public.destinations for select
  using (is_active = true or public.is_admin());

create policy "Public read destination translations"
  on public.destination_translations for select
  using (true);

create policy "Public read exchange rates"
  on public.exchange_rates for select
  using (true);

create policy "Public read active subscription plans"
  on public.provider_subscription_plans for select
  using (is_active = true or public.is_admin());

create policy "Public read active homepage sections"
  on public.homepage_sections for select
  using (is_active = true or public.is_admin());

-- -------------------------
-- 3. PROVIDERS ISOLATION
-- -------------------------
create policy "Providers visible to members, admins, or public if approved"
  on public.providers for select
  using (
    (verification_status = 'approved' and is_active = true)
    or public.is_provider_member(id)
    or public.is_admin()
  );

create policy "Authenticated users can apply as provider"
  on public.providers for insert
  with check (auth.uid() = owner_user_id and verification_status = 'draft' and is_active = false);

create policy "Provider owner or admin can update provider"
  on public.providers for update
  using (auth.uid() = owner_user_id or public.is_admin())
  with check (auth.uid() = owner_user_id or public.is_admin());

create policy "Provider members read own team"
  on public.provider_users for select
  using (public.is_provider_member(provider_id) or public.is_admin());

create policy "Provider documents isolated"
  on public.provider_documents for all
  using (public.is_provider_member(provider_id) or public.is_admin())
  with check (public.is_provider_member(provider_id) or public.is_admin());

create policy "Provider verifications read isolated"
  on public.provider_verifications for select
  using (public.is_provider_member(provider_id) or public.is_admin());

create policy "Provider subscriptions read isolated"
  on public.provider_subscriptions for select
  using (public.is_provider_member(provider_id) or public.is_admin());

-- -------------------------
-- 4. SERVICES CATALOG & PROVIDER MANAGEMENT
-- -------------------------
create policy "Properties read public or owning provider"
  on public.properties for select
  using (
    is_published = true
    or public.is_provider_member(provider_id)
    or public.is_admin()
  );

create policy "Properties manage by owning provider"
  on public.properties for all
  using (public.is_provider_member(provider_id) or public.is_admin())
  with check (public.is_provider_member(provider_id) or public.is_admin());

create policy "Vehicles read public or owning provider"
  on public.vehicles for select
  using (
    is_published = true
    or public.is_provider_member(provider_id)
    or public.is_admin()
  );

create policy "Vehicles manage by owning provider"
  on public.vehicles for all
  using (public.is_provider_member(provider_id) or public.is_admin())
  with check (public.is_provider_member(provider_id) or public.is_admin());

create policy "Tours read public or owning provider"
  on public.tours for select
  using (
    is_published = true
    or public.is_provider_member(provider_id)
    or public.is_admin()
  );

create policy "Tours manage by owning provider"
  on public.tours for all
  using (public.is_provider_member(provider_id) or public.is_admin())
  with check (public.is_provider_member(provider_id) or public.is_admin());

create policy "Public read published packages"
  on public.travel_packages for select
  using (is_published = true or public.is_admin());

create policy "Public read package items"
  on public.package_items for select
  using (true);

create policy "Public read rooms and availability"
  on public.rooms for select
  using (true);

create policy "Public read room availability"
  on public.room_availability for select
  using (true);

create policy "Public read vehicle availability"
  on public.vehicle_availability for select
  using (true);

create policy "Public read tour schedules"
  on public.tour_schedules for select
  using (true);

create policy "Public read service images"
  on public.property_images for select using (true);

create policy "Public read vehicle images"
  on public.vehicle_images for select using (true);

create policy "Public read tour images"
  on public.tour_images for select using (true);

-- -------------------------
-- 5. CUSTOMER TRIPS & BOOKINGS
-- -------------------------
create policy "Users manage own trips"
  on public.trips for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Users manage own trip items"
  on public.trip_items for all
  using (
    exists (
      select 1 from public.trips t
      where t.id = trip_id and (t.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Customers read own bookings or admin"
  on public.bookings for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Booking items readable by customer, owning provider, or admin"
  on public.booking_items for select
  using (
    public.is_provider_member(provider_id)
    or public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

create policy "Booking events readable by customer or admin"
  on public.booking_events for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

create policy "Booking guests readable by customer or admin"
  on public.booking_guests for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

create policy "Booking documents readable by customer or admin"
  on public.booking_documents for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

-- -------------------------
-- 6. PAYMENTS, BALANCES & ADMIN-ONLY FINANCE
-- -------------------------
create policy "Customers read own payments"
  on public.payments for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Providers read own balances"
  on public.provider_balances for select
  using (public.is_provider_member(provider_id) or public.is_admin());

create policy "Providers read own payouts"
  on public.provider_payouts for select
  using (public.is_provider_member(provider_id) or public.is_admin());

create policy "Providers read own booking commissions"
  on public.booking_commissions for select
  using (public.is_provider_member(provider_id) or public.is_admin());

create policy "Admin only commission rules"
  on public.commission_rules for all
  using (public.has_role('super_admin') or public.has_role('finance_admin'))
  with check (public.has_role('super_admin') or public.has_role('finance_admin'));

create policy "Admin only webhook events"
  on public.payment_webhook_events for select
  using (public.has_role('super_admin') or public.has_role('finance_admin'));

create policy "Admin only financial ledger"
  on public.financial_ledger for select
  using (public.has_role('super_admin') or public.has_role('finance_admin'));

-- -------------------------
-- 7. REVIEWS, WISHLISTS, NOTIFICATIONS, SUPPORT & AUDIT
-- -------------------------
create policy "Public read approved reviews"
  on public.reviews for select
  using (moderation_status = 'approved' or auth.uid() = user_id or public.is_admin());

create policy "Users manage own wishlists"
  on public.wishlists for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Users manage own wishlist items"
  on public.wishlist_items for all
  using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  );

create policy "Users read own notifications"
  on public.notifications for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users read and create own support tickets"
  on public.support_tickets for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Admin only integration configs"
  on public.integration_configs for all
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

create policy "Admin only platform settings"
  on public.platform_settings for all
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

create policy "Admin only audit logs"
  on public.audit_logs for select
  using (public.has_role('super_admin'));