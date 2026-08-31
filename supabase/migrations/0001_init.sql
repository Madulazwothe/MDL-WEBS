-- ============================================================================
-- MDL Plumbing and Projects — Client & Ops Platform
-- Initial schema: roles, services, quotes, bookings, job updates, invoices
-- Run this once in the Supabase SQL editor on a fresh project.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type user_role as enum ('customer', 'staff', 'admin');
create type quote_status as enum ('pending', 'reviewed', 'quoted', 'accepted', 'declined', 'converted');
create type booking_status as enum ('scheduled', 'in_progress', 'completed', 'cancelled');
create type invoice_status as enum ('draft', 'sent', 'paid', 'overdue');

-- ----------------------------------------------------------------------------
-- Reference number sequences (Q-2026-00001, J-2026-00001, INV-2026-00001)
-- ----------------------------------------------------------------------------
create sequence quote_ref_seq;
create sequence job_ref_seq;
create sequence invoice_ref_seq;

-- ----------------------------------------------------------------------------
-- profiles — one row per auth.users row, carries the role
-- ----------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role user_role not null default 'customer',
  created_at timestamptz not null default now()
);

comment on table profiles is 'App-level profile + role for every auth user (customer, staff, or admin).';

-- ----------------------------------------------------------------------------
-- services — the MDL service catalogue
-- ----------------------------------------------------------------------------
create table services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  icon text not null default 'wrench',
  is_new boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- quote_requests — customer submits, admin/staff reviews and prices
-- ----------------------------------------------------------------------------
create table quote_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'Q-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('quote_ref_seq')::text, 5, '0')
  ),
  customer_id uuid not null references profiles(id) on delete cascade,
  service_id uuid references services(id) on delete set null,
  description text not null,
  address text not null,
  preferred_date date,
  status quote_status not null default 'pending',
  quoted_amount numeric(10, 2),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index quote_requests_customer_idx on quote_requests(customer_id);
create index quote_requests_status_idx on quote_requests(status);

-- ----------------------------------------------------------------------------
-- bookings — a scheduled/active job, optionally born from a quote
-- ----------------------------------------------------------------------------
create table bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'J-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('job_ref_seq')::text, 5, '0')
  ),
  quote_request_id uuid references quote_requests(id) on delete set null,
  customer_id uuid not null references profiles(id) on delete cascade,
  service_id uuid references services(id) on delete set null,
  assigned_staff_id uuid references profiles(id) on delete set null,
  scheduled_date date,
  address text not null,
  status booking_status not null default 'scheduled',
  notes text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index bookings_customer_idx on bookings(customer_id);
create index bookings_staff_idx on bookings(assigned_staff_id);
create index bookings_status_idx on bookings(status);

-- ----------------------------------------------------------------------------
-- job_updates — timeline of notes staff/admin leave on a booking
-- ----------------------------------------------------------------------------
create table job_updates (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  author_id uuid not null references profiles(id),
  note text not null,
  created_at timestamptz not null default now()
);

create index job_updates_booking_idx on job_updates(booking_id);

-- ----------------------------------------------------------------------------
-- invoices — one per completed booking
-- ----------------------------------------------------------------------------
create table invoices (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default (
    'INV-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('invoice_ref_seq')::text, 5, '0')
  ),
  booking_id uuid not null references bookings(id) on delete cascade,
  customer_id uuid not null references profiles(id) on delete cascade,
  amount numeric(10, 2) not null,
  status invoice_status not null default 'draft',
  due_date date,
  paid_at timestamptz,
  payment_method text,
  created_at timestamptz not null default now()
);

create index invoices_customer_idx on invoices(customer_id);
create index invoices_status_idx on invoices(status);

-- ============================================================================
-- Triggers
-- ============================================================================

-- Auto-create a profile row (role='customer') whenever someone signs up.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone',
    'customer'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Keep quote_requests.updated_at current.
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger quote_requests_set_updated_at
  before update on quote_requests
  for each row execute function set_updated_at();

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table profiles enable row level security;
alter table services enable row level security;
alter table quote_requests enable row level security;
alter table bookings enable row level security;
alter table job_updates enable row level security;
alter table invoices enable row level security;

-- security definer helper avoids RLS recursion when policies check role
create or replace function auth_role()
returns user_role
language sql
security definer
stable
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

-- profiles ---------------------------------------------------------------
create policy "profiles_select" on profiles for select
  using (id = auth.uid() or auth_role() in ('staff', 'admin'));

create policy "profiles_update_own" on profiles for update
  using (id = auth.uid());

create policy "profiles_admin_manage" on profiles for all
  using (auth_role() = 'admin');

-- services -----------------------------------------------------------------
create policy "services_select_all" on services for select
  using (true);

create policy "services_admin_insert" on services for insert
  with check (auth_role() = 'admin');

create policy "services_admin_update" on services for update
  using (auth_role() = 'admin');

create policy "services_admin_delete" on services for delete
  using (auth_role() = 'admin');

-- quote_requests -------------------------------------------------------------
create policy "quotes_select" on quote_requests for select
  using (customer_id = auth.uid() or auth_role() in ('staff', 'admin'));

create policy "quotes_insert_own" on quote_requests for insert
  with check (customer_id = auth.uid());

create policy "quotes_update" on quote_requests for update
  using (auth_role() in ('staff', 'admin') or customer_id = auth.uid());

-- bookings -------------------------------------------------------------------
create policy "bookings_select" on bookings for select
  using (
    customer_id = auth.uid()
    or assigned_staff_id = auth.uid()
    or auth_role() in ('staff', 'admin')
  );

create policy "bookings_admin_insert" on bookings for insert
  with check (auth_role() in ('staff', 'admin'));

create policy "bookings_update" on bookings for update
  using (assigned_staff_id = auth.uid() or auth_role() = 'admin');

-- job_updates ------------------------------------------------------------------
create policy "job_updates_select" on job_updates for select
  using (
    exists (
      select 1 from bookings b
      where b.id = booking_id
        and (b.customer_id = auth.uid() or b.assigned_staff_id = auth.uid() or auth_role() in ('staff', 'admin'))
    )
  );

create policy "job_updates_insert" on job_updates for insert
  with check (auth_role() in ('staff', 'admin') and author_id = auth.uid());

-- invoices -----------------------------------------------------------------
create policy "invoices_select" on invoices for select
  using (customer_id = auth.uid() or auth_role() in ('staff', 'admin'));

create policy "invoices_admin_insert" on invoices for insert
  with check (auth_role() = 'admin');

create policy "invoices_admin_update" on invoices for update
  using (auth_role() = 'admin');

-- ============================================================================
-- Seed data — MDL's current service catalogue
-- ============================================================================
insert into services (name, slug, description, icon, is_new, display_order) values
  ('Plumbing', 'plumbing', 'All plumbing installations, repairs & maintenance', 'wrench', false, 1),
  ('Drain Cleaning', 'drain-cleaning', 'Blocked drains, sewer & pipe cleaning', 'waves', false, 2),
  ('Toilet Repairs', 'toilet-repairs', 'All toilet issues fixed fast', 'toilet', false, 3),
  ('Geyser Installation & Repairs', 'geyser', 'Installation, repairs & maintenance', 'flame', false, 4),
  ('Leak Detection', 'leak-detection', 'Accurate leak detection & solutions', 'droplet', false, 5),
  ('Electrical', 'electrical', 'Electrical installations, repairs & maintenance', 'zap', true, 6),
  ('Building Maintenance', 'building-maintenance', 'General building repairs, painting, tiling, ceilings, doors, roofs & more', 'hammer', false, 7),
  ('Cleaning Services', 'cleaning', 'General cleaning, deep cleaning, window & glass cleaning, post-construction cleaning', 'sparkles', false, 8),
  ('Outdoor Maintenance', 'outdoor-maintenance', 'Garden maintenance, grass cutting, trimming, yard cleaning, rubbish removal', 'leaf', false, 9);

-- ============================================================================
-- Bootstrapping the first admin
-- ============================================================================
-- 1. Sign up normally through the app (this becomes a 'customer').
-- 2. In the Supabase SQL editor, run:
--      update profiles set role = 'admin' where id = '<the new user''s uuid from auth.users>';
-- 3. Log back in — you'll land in the admin dashboard.
