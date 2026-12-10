-- VitalPulse One-Time Pairing Codes Schema
create table if not exists public.pairing_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  caregiver_id uuid not null references auth.users(id) on delete cascade,
  patient_id text not null default 'PT-4092',
  is_used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.pairing_codes enable row level security;

-- Ensure anon and authenticated roles have table-level privileges
grant select, update on public.pairing_codes to anon;
grant select, insert, update on public.pairing_codes to authenticated;

-- Caregivers can insert their own pairing codes
drop policy if exists "Caregivers can create pairing codes" on public.pairing_codes;
create policy "Caregivers can create pairing codes"
  on public.pairing_codes
  for insert
  to authenticated
  with check (auth.uid() = caregiver_id);

-- Caregivers can view their own pairing codes
drop policy if exists "Caregivers can view own pairing codes" on public.pairing_codes;
create policy "Caregivers can view own pairing codes"
  on public.pairing_codes
  for select
  to authenticated
  using (auth.uid() = caregiver_id);

-- Elderly devices (anon) can verify an unused, non-expired pairing code
drop policy if exists "Anyone can verify active pairing code" on public.pairing_codes;
create policy "Anyone can verify active pairing code"
  on public.pairing_codes
  for select
  to anon, authenticated
  using (is_used = false and expires_at > now());

-- Elderly devices (anon) can mark a valid pairing code as used (one-time)
drop policy if exists "Anyone can consume active pairing code" on public.pairing_codes;
create policy "Anyone can consume active pairing code"
  on public.pairing_codes
  for update
  to anon, authenticated
  using (is_used = false and expires_at > now())
  with check (is_used = true);
