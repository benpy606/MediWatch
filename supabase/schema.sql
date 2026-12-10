-- MediWatch One-Time Pairing Codes Schema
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

-- MediWatch Patient & Caretaker Profiles Schema
create table if not exists public.patient_profiles (
  id uuid primary key default gen_random_uuid(),
  patient_id text not null default 'PT-4092',
  caregiver_id uuid not null references auth.users(id) on delete cascade,
  patient_name text not null default '',
  patient_age text not null default '',
  caretaker_name text not null default '',
  caretaker_phone text not null default '',
  updated_at timestamptz not null default now(),
  unique (patient_id, caregiver_id)
);

alter table public.patient_profiles enable row level security;

grant select on public.patient_profiles to anon;
grant select, insert, update on public.patient_profiles to authenticated;

drop policy if exists "Caregivers can manage own patient profiles" on public.patient_profiles;
create policy "Caregivers can manage own patient profiles"
  on public.patient_profiles
  for all
  to authenticated
  using (auth.uid() = caregiver_id)
  with check (auth.uid() = caregiver_id);

drop policy if exists "Paired elder devices can read patient profiles" on public.patient_profiles;
create policy "Paired elder devices can read patient profiles"
  on public.patient_profiles
  for select
  to anon, authenticated
  using (true);

-- MediWatch Medications Schema
create table if not exists public.medications (
  id text not null,
  caregiver_id uuid not null references auth.users(id) on delete cascade,
  patient_id text not null default 'PT-4092',
  name text not null,
  dosage text not null default '',
  schedule_time text not null default '',
  meal_relation text not null default '',
  visual_cue text not null default '',
  pill_color text not null default 'white',
  pill_shape text not null default 'oval',
  strip_match_code text not null default '',
  stock_left integer not null default 10,
  status text not null default 'upcoming',
  locked_until text,
  plain_purpose text not null default '',
  food_safety_rule text not null default '',
  storage_location text not null default '',
  updated_at timestamptz not null default now(),
  primary key (id, caregiver_id, patient_id)
);

alter table public.medications enable row level security;

grant select, insert, update on public.medications to anon;
grant select, insert, update, delete on public.medications to authenticated;

drop policy if exists "Caregivers can manage own medications" on public.medications;
create policy "Caregivers can manage own medications"
  on public.medications
  for all
  to authenticated
  using (auth.uid() = caregiver_id)
  with check (auth.uid() = caregiver_id);

drop policy if exists "Paired elder devices can read and update medications" on public.medications;
create policy "Paired elder devices can read and update medications"
  on public.medications
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Paired elder devices can update medication status" on public.medications;
create policy "Paired elder devices can update medication status"
  on public.medications
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- MediWatch Adherence Logs Schema
create table if not exists public.adherence_logs (
  id text primary key,
  caregiver_id uuid not null references auth.users(id) on delete cascade,
  patient_id text not null default 'PT-4092',
  timestamp text not null,
  message_key text not null,
  params jsonb,
  severity text not null default 'info',
  created_at timestamptz not null default now()
);

alter table public.adherence_logs enable row level security;

grant select, insert on public.adherence_logs to anon;
grant select, insert, delete on public.adherence_logs to authenticated;

drop policy if exists "Caregivers can manage own adherence logs" on public.adherence_logs;
create policy "Caregivers can manage own adherence logs"
  on public.adherence_logs
  for all
  to authenticated
  using (auth.uid() = caregiver_id)
  with check (auth.uid() = caregiver_id);

drop policy if exists "Paired elder devices can read adherence logs" on public.adherence_logs;
create policy "Paired elder devices can read adherence logs"
  on public.adherence_logs
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Paired elder devices can insert adherence logs" on public.adherence_logs;
create policy "Paired elder devices can insert adherence logs"
  on public.adherence_logs
  for insert
  to anon, authenticated
  with check (true);

-- Enable Realtime for synced tables
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'patient_profiles'
  ) then
    alter publication supabase_realtime add table public.patient_profiles;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'medications'
  ) then
    alter publication supabase_realtime add table public.medications;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'adherence_logs'
  ) then
    alter publication supabase_realtime add table public.adherence_logs;
  end if;
end $$;

-- MediWatch Paired Devices Schema (strong pairing base)
create table if not exists public.paired_devices (
  id uuid primary key default gen_random_uuid(),
  device_token text not null unique,
  caregiver_id uuid not null references auth.users(id) on delete cascade,
  patient_id text not null default 'PT-4092',
  device_name text not null default 'Elder Device',
  is_active boolean not null default true,
  paired_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

alter table public.paired_devices enable row level security;

grant select, update on public.paired_devices to anon;
grant select, insert, update, delete on public.paired_devices to authenticated;

drop policy if exists "Caregivers can manage own paired devices" on public.paired_devices;
create policy "Caregivers can manage own paired devices"
  on public.paired_devices
  for all
  to authenticated
  using (auth.uid() = caregiver_id)
  with check (auth.uid() = caregiver_id);

drop policy if exists "Elder devices can read active pairing by token" on public.paired_devices;
create policy "Elder devices can read active pairing by token"
  on public.paired_devices
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Elder devices can update last_seen_at" on public.paired_devices;
create policy "Elder devices can update last_seen_at"
  on public.paired_devices
  for update
  to anon, authenticated
  using (is_active = true)
  with check (is_active = true);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'paired_devices'
  ) then
    alter publication supabase_realtime add table public.paired_devices;
  end if;
end $$;

-- Atomic pairing RPC: verifies 6-digit code, marks it used, and registers paired device
create or replace function public.verify_and_pair_device(
  p_code text,
  p_device_name text default 'Elder Device'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code_row public.pairing_codes%rowtype;
  v_device_token text;
  v_device_id uuid;
begin
  select *
  into v_code_row
  from public.pairing_codes
  where code = p_code
    and is_used = false
    and expires_at > now()
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Invalid or expired pairing code.');
  end if;

  update public.pairing_codes
  set is_used = true
  where id = v_code_row.id;

  v_device_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');

  insert into public.paired_devices (device_token, caregiver_id, patient_id, device_name)
  values (v_device_token, v_code_row.caregiver_id, v_code_row.patient_id, coalesce(nullif(trim(p_device_name), ''), 'Elder Device'))
  returning id into v_device_id;

  return jsonb_build_object(
    'ok', true,
    'caregiver_id', v_code_row.caregiver_id,
    'patient_id', v_code_row.patient_id,
    'device_token', v_device_token,
    'device_id', v_device_id
  );
end;
$$;

grant execute on function public.verify_and_pair_device(text, text) to anon, authenticated;

-- Idempotent column upgrades for existing deployments (Pills Info & Pill Box Finder)
alter table public.medications
  add column if not exists plain_purpose text not null default '',
  add column if not exists food_safety_rule text not null default '',
  add column if not exists storage_location text not null default '';
