-- LevelUp Wallet: Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- Based on Section 8 of teen-expense-tracker-guide.md
-- Rule 10: All monetary amounts are stored as whole paise (BIGINT integers), never decimals.

create extension if not exists "pgcrypto";

-- 1. Users profile (linked to Supabase Auth user)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  age_band text not null check (age_band in ('13-15', '16-17', '18-19')),
  guardian_consent boolean not null default false,
  guardian_email text,
  guardian_verified_at timestamptz,
  parent_view_enabled boolean not null default false,
  currency text not null default 'INR',
  created_at timestamptz not null default now()
);

-- 2. Transactions (expenses and income)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (type in ('expense', 'income')),
  amount_paise bigint not null check (amount_paise > 0),
  category text not null,
  need_or_want text check (need_or_want in ('need', 'want')),
  payment_mode text not null default 'upi' check (payment_mode in ('cash', 'upi')),
  note text not null default '',
  date date not null,
  created_at timestamptz not null default now()
);

-- 3. Budgets (monthly total or category-specific limits)
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  month text not null, -- YYYY-MM
  category text not null, -- 'TOTAL' or category name
  limit_paise bigint not null check (limit_paise >= 0),
  unique (user_id, month, category)
);

-- 4. Savings Goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  target_paise bigint not null check (target_paise > 0),
  saved_paise bigint not null default 0 check (saved_paise >= 0),
  deadline date,
  created_at timestamptz not null default now()
);

-- 5. Recurring expenses / reminders
create table if not exists public.recurring (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  amount_paise bigint not null check (amount_paise > 0),
  category text not null default 'Recharge',
  frequency text not null check (frequency in ('weekly', 'monthly', 'yearly')),
  next_date date not null,
  active boolean not null default true
);

-- 6. Lent / Borrowed list (friends debts)
create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  person text not null,
  amount_paise bigint not null check (amount_paise > 0),
  direction text not null check (direction in ('lent', 'borrowed')),
  note text not null default '',
  settled boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. 24-hour Wish List (impulse protection)
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  amount_paise bigint not null check (amount_paise > 0),
  category text not null default 'Other',
  added_at timestamptz not null default now(),
  status text not null default 'cooling' check (status in ('cooling', 'bought', 'skipped'))
);

-- Enable Row-Level Security on every table (each user reads/writes only his own rows)
alter table public.users enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.goals enable row level security;
alter table public.recurring enable row level security;
alter table public.debts enable row level security;
alter table public.wishlist_items enable row level security;

-- RLS Policies
create policy "Users select own profile" on public.users for select using (auth.uid() = id);
create policy "Users insert own profile" on public.users for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.users for update using (auth.uid() = id);
create policy "Users delete own profile" on public.users for delete using (auth.uid() = id);

create policy "Users manage own transactions" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own budgets" on public.budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own goals" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own recurring" on public.recurring
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own debts" on public.debts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own wishlist" on public.wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
