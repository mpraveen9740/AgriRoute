-- AgriRoute Intelligence — Initial PostgreSQL & Row Level Security Schema
-- Run this script in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES TABLE
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'farmer' check (role in ('farmer', 'buyer', 'transport_provider', 'storage_provider', 'admin')),
  phone text,
  show_phone_to_buyers boolean not null default false,
  email text,
  village text,
  district text,
  state text default 'Karnataka',
  preferred_language text not null default 'en',
  business_name text,
  buyer_type text,
  business_details text,
  avatar_url text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended')),
  notification_email boolean not null default true,
  notification_sms boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper function to check admin role safely without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  );
$$;

-- Trigger to auto-create profile on Supabase Auth signup (blocks self-assigning 'admin')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'farmer');
  if requested_role in ('farmer', 'buyer', 'transport_provider', 'storage_provider') then
    safe_role := requested_role;
  else
    safe_role := 'farmer';
  end if;

  insert into public.profiles (
    id,
    full_name,
    role,
    phone,
    email,
    village,
    district,
    state,
    preferred_language,
    business_name,
    buyer_type,
    business_details
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    safe_role,
    new.raw_user_meta_data->>'phone',
    new.email,
    new.raw_user_meta_data->>'village',
    new.raw_user_meta_data->>'district',
    coalesce(new.raw_user_meta_data->>'state', 'Karnataka'),
    coalesce(new.raw_user_meta_data->>'preferred_language', 'en'),
    new.raw_user_meta_data->>'business_name',
    new.raw_user_meta_data->>'buyer_type',
    new.raw_user_meta_data->>'business_details'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Privacy-safe public directory view (never exposes personal phone/email without consent)
create or replace view public.public_profiles as
select
  id,
  full_name,
  role,
  village,
  district,
  state,
  business_name,
  buyer_type,
  avatar_url,
  verification_status,
  account_status,
  case
    when show_phone_to_buyers = true and auth.uid() is not null then phone
    else null
  end as public_phone,
  created_at
from public.profiles
where account_status = 'active';

-- ============================================================================
-- 2. PRODUCE LISTINGS TABLE
-- ============================================================================
create table if not exists public.produce_listings (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  crop_name text not null,
  crop_category text not null,
  crop_variety text,
  quantity numeric(12,2) not null check (quantity >= 0),
  quantity_unit text not null default 'kg',
  quality text not null default 'Grade A',
  expected_price numeric(12,2) not null check (expected_price >= 0),
  price_unit text not null default 'per kg',
  price_negotiable boolean not null default true,
  harvest_date date,
  available_from date,
  village text,
  district text not null,
  state text not null default 'Karnataka',
  location text,
  description text,
  image_urls text[] not null default '{}',
  status text not null default 'published' check (
    status in ('draft', 'published', 'receiving_enquiries', 'negotiation', 'partially_sold', 'sold', 'paused', 'expired', 'removed')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_produce_listings_farmer on public.produce_listings(farmer_id);
create index if not exists idx_produce_listings_status on public.produce_listings(status);
create index if not exists idx_produce_listings_crop on public.produce_listings(crop_name);
create index if not exists idx_produce_listings_district on public.produce_listings(district);

-- ============================================================================
-- 3. BUYER ENQUIRIES TABLE
-- ============================================================================
create table if not exists public.buyer_enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.produce_listings(id) on delete cascade,
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  buyer_name text not null,
  buyer_type text,
  requested_quantity numeric(12,2) not null check (requested_quantity > 0),
  quantity_unit text not null default 'kg',
  proposed_price numeric(12,2) not null check (proposed_price >= 0),
  counter_price numeric(12,2),
  message text,
  contact_preference text not null default 'in_app',
  status text not null default 'enquiry_sent' check (
    status in (
      'enquiry_sent',
      'awaiting_response',
      'offer_received',
      'counteroffer',
      'accepted',
      'rejected',
      'negotiation',
      'sale_completed',
      'cancelled'
    )
  ),
  farmer_response text,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_buyer_enquiries_farmer on public.buyer_enquiries(farmer_id);
create index if not exists idx_buyer_enquiries_buyer on public.buyer_enquiries(buyer_id);
create index if not exists idx_buyer_enquiries_listing on public.buyer_enquiries(listing_id);

-- ============================================================================
-- 4. MESSAGES TABLE
-- ============================================================================
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.buyer_enquiries(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_enquiry on public.messages(enquiry_id, created_at);

-- ============================================================================
-- 5. SAVED LISTINGS TABLE
-- ============================================================================
create table if not exists public.saved_listings (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.produce_listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(buyer_id, listing_id)
);

-- ============================================================================
-- 6. TRANSPORT PROVIDERS & ENQUIRIES
-- ============================================================================
create table if not exists public.transport_providers (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.profiles(id) on delete cascade,
  provider_name text not null,
  vehicle_type text not null,
  capacity text not null,
  service_area text not null,
  indicative_price text not null,
  status text not null default 'available' check (status in ('available', 'limited', 'unavailable')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.transport_enquiries (
  id uuid primary key default gen_random_uuid(),
  provider_record_id uuid references public.transport_providers(id) on delete set null,
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  pickup_location text not null,
  destination text not null,
  produce_name text not null,
  quantity text not null,
  preferred_date date not null,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'responded', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 7. STORAGE FACILITIES & ENQUIRIES
-- ============================================================================
create table if not exists public.storage_facilities (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.profiles(id) on delete cascade,
  facility_name text not null,
  location text not null,
  storage_type text not null,
  capacity text not null,
  suitable_crops text not null,
  indicative_charges text not null,
  status text not null default 'available' check (status in ('available', 'limited', 'full')),
  created_at timestamptz not null default now()
);

create table if not exists public.storage_enquiries (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid references public.storage_facilities(id) on delete set null,
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  produce_name text not null,
  quantity text not null,
  duration_days integer,
  preferred_start_date date,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'responded', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 8. TRANSACTIONS TABLE
-- ============================================================================
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.buyer_enquiries(id) on delete cascade,
  listing_id uuid references public.produce_listings(id) on delete set null,
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  agreed_quantity numeric(12,2) not null check (agreed_quantity > 0),
  quantity_unit text not null default 'kg',
  agreed_price numeric(12,2) not null check (agreed_price >= 0),
  farmer_confirmed boolean not null default false,
  buyer_confirmed boolean not null default false,
  status text not null default 'agreed' check (status in ('agreed', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 9. TRUST & SAFETY: REPORTS & VERIFICATION REQUESTS
-- ============================================================================
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete set null,
  reported_listing_id uuid references public.produce_listings(id) on delete set null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  admin_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  business_name text not null,
  document_reference text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.produce_listings enable row level security;
alter table public.buyer_enquiries enable row level security;
alter table public.messages enable row level security;
alter table public.saved_listings enable row level security;
alter table public.transport_providers enable row level security;
alter table public.transport_enquiries enable row level security;
alter table public.storage_facilities enable row level security;
alter table public.storage_enquiries enable row level security;
alter table public.transactions enable row level security;
alter table public.reports enable row level security;
alter table public.verification_requests enable row level security;

-- Profiles: users read/update own profile; admins read/update all
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Users can update own non-privileged profile fields" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
    and verification_status = (select verification_status from public.profiles where id = auth.uid())
    and account_status = (select account_status from public.profiles where id = auth.uid())
  );

create policy "Admins can update any profile" on public.profiles
  for update using (public.is_admin());

-- Produce listings: public sees active listings; farmers manage their own; admins manage all
create policy "Public can view published produce listings" on public.produce_listings
  for select using (
    status in ('published', 'receiving_enquiries', 'negotiation', 'partially_sold')
    or farmer_id = auth.uid()
    or public.is_admin()
  );

create policy "Farmers can insert own listings" on public.produce_listings
  for insert with check (auth.uid() = farmer_id);

create policy "Farmers and admins can update listings" on public.produce_listings
  for update using (auth.uid() = farmer_id or public.is_admin());

create policy "Farmers and admins can delete listings" on public.produce_listings
  for delete using (auth.uid() = farmer_id or public.is_admin());

-- Buyer enquiries: involved farmer, buyer, or admin
create policy "Involved parties can view enquiries" on public.buyer_enquiries
  for select using (auth.uid() = farmer_id or auth.uid() = buyer_id or public.is_admin());

create policy "Buyers can create enquiries" on public.buyer_enquiries
  for insert with check (auth.uid() = buyer_id);

create policy "Farmer or buyer can update enquiry" on public.buyer_enquiries
  for update using (auth.uid() = farmer_id or auth.uid() = buyer_id or public.is_admin());

-- Messages: sender or receiver only
create policy "Participants can view messages" on public.messages
  for select using (auth.uid() = sender_id or auth.uid() = receiver_id or public.is_admin());

create policy "Participants can send messages" on public.messages
  for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.buyer_enquiries e
      where e.id = enquiry_id and (e.farmer_id = auth.uid() or e.buyer_id = auth.uid())
    )
  );

create policy "Receivers can mark messages read" on public.messages
  for update using (auth.uid() = receiver_id);

-- Saved listings: buyer owns their saved list
create policy "Buyers manage own saved listings" on public.saved_listings
  for all using (auth.uid() = buyer_id) with check (auth.uid() = buyer_id);

-- Transport providers & enquiries
create policy "Anyone can view transport providers" on public.transport_providers
  for select using (true);

create policy "Providers manage own transport entries" on public.transport_providers
  for all using (auth.uid() = provider_id or public.is_admin())
  with check (auth.uid() = provider_id or public.is_admin());

create policy "Farmers and admins view own transport enquiries" on public.transport_enquiries
  for select using (
    auth.uid() = farmer_id
    or public.is_admin()
    or exists (
      select 1 from public.transport_providers tp
      where tp.id = provider_record_id and tp.provider_id = auth.uid()
    )
  );

create policy "Farmers create transport enquiries" on public.transport_enquiries
  for insert with check (auth.uid() = farmer_id);

-- Storage facilities & enquiries
create policy "Anyone can view storage facilities" on public.storage_facilities
  for select using (true);

create policy "Providers manage own storage facilities" on public.storage_facilities
  for all using (auth.uid() = provider_id or public.is_admin())
  with check (auth.uid() = provider_id or public.is_admin());

create policy "Farmers and providers view storage enquiries" on public.storage_enquiries
  for select using (
    auth.uid() = farmer_id
    or public.is_admin()
    or exists (
      select 1 from public.storage_facilities sf
      where sf.id = facility_id and sf.provider_id = auth.uid()
    )
  );

create policy "Farmers create storage enquiries" on public.storage_enquiries
  for insert with check (auth.uid() = farmer_id);

-- Transactions
create policy "Participants view transactions" on public.transactions
  for select using (auth.uid() = farmer_id or auth.uid() = buyer_id or public.is_admin());

create policy "Participants create transactions" on public.transactions
  for insert with check (auth.uid() = farmer_id or auth.uid() = buyer_id);

create policy "Participants update transactions" on public.transactions
  for update using (auth.uid() = farmer_id or auth.uid() = buyer_id or public.is_admin());

-- Reports
create policy "Reporters and admins view reports" on public.reports
  for select using (auth.uid() = reporter_id or public.is_admin());

create policy "Authenticated users create reports" on public.reports
  for insert with check (auth.uid() = reporter_id);

create policy "Admins manage reports" on public.reports
  for update using (public.is_admin());

-- Verification requests
create policy "Users view own verification requests" on public.verification_requests
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Users submit verification requests" on public.verification_requests
  for insert with check (auth.uid() = user_id);

create policy "Admins update verification requests" on public.verification_requests
  for update using (public.is_admin());

-- ============================================================================
-- 11. STORAGE BUCKETS & POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('produce-images', 'produce-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Public read access for produce images"
  on storage.objects for select
  using (bucket_id in ('produce-images', 'avatars'));

create policy "Authenticated users upload own produce images"
  on storage.objects for insert
  with check (
    bucket_id in ('produce-images', 'avatars')
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own uploaded images"
  on storage.objects for delete
  using (
    bucket_id in ('produce-images', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
