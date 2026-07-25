-- Run this once in the Supabase SQL editor for your project.
-- It creates one profile per owner (linked to their auth account)
-- and a customers table scoped so each owner only ever sees their own rows.

create extension if not exists "pgcrypto";

-- One row per owner, keyed to their Supabase auth account.
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  business_name text not null,
  business_type text not null,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Owners can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Owners can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

create policy "Owners can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- Each owner's customer list. owner_id scopes every row to one owner.
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  phone text not null,
  cycle_days integer not null default 10,
  price integer not null default 0,
  last_delivered timestamptz not null default now(),
  balance_due integer not null default 0,
  address text,
  created_at timestamptz not null default now()
);

alter table customers enable row level security;

create policy "Owners can view their own customers"
  on customers for select
  using (auth.uid() = owner_id);

create policy "Owners can insert their own customers"
  on customers for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their own customers"
  on customers for update
  using (auth.uid() = owner_id);

create policy "Owners can delete their own customers"
  on customers for delete
  using (auth.uid() = owner_id);

create index if not exists customers_owner_id_idx on customers (owner_id);
