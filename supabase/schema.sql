-- ============================================================================
-- Dr. Saleem Tabani Clinic — Complete Supabase PostgreSQL Schema (Active Pages)
-- Active Pages & Modules Included:
--   1. Admin Auth & RBAC (admin_users)
--   2. Home Page (home_content)
--   3. Contact Page & Clinic Settings (clinic_contact, contact_messages)
--   4. About Page — Doctors, Nurses & Staff (doctors, staff_members)
--   5. Services Page (services)
--   6. Clinic Page — Spaces Gallery & Timings (clinic_spaces)
--   7. Blog Page (blog_articles)
--   8. Appointments Page (appointments)
--   9. Reviews Page (patient_reviews)
--  10. Patient Login / Account Page (patient_logins + auth.users sync)
--
-- Excluded (Removed Sections):
--   - Medicines / Pharmacy (medicine_tablets, syrup_bottles, injections, medicine_orders)
--   - Clinic Videos (clinic_videos)
--
-- Execution Instructions:
--   1. Open Supabase Dashboard -> SQL Editor -> New Query
--   2. Paste this entire script and click Run
--   3. To grant Super Admin access (without hardcoded emails), run:
--      SELECT public.grant_clinic_admin('your-admin@example.com', 'Clinic Admin', 'Super Admin');
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. CORE UTILITY FUNCTIONS
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. ADMIN USERS & ROLE MANAGEMENT (NO HARDCODED EMAILS)
-- ============================================================================

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text not null unique check (email = lower(trim(email)) and position('@' in email) > 1),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  role text not null default 'Super Admin' check (role in ('Super Admin', 'Clinic Admin', 'Staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_users_email on public.admin_users(lower(email));
create index if not exists idx_admin_users_user_id on public.admin_users(user_id);

create or replace function public.normalize_admin_user_row()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  new.email := lower(trim(new.email));
  if new.user_id is null then
    select u.id
    into new.user_id
    from auth.users u
    where lower(u.email) = new.email
      and u.email_confirmed_at is not null
    limit 1;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_normalize_admin_user_row on public.admin_users;
create trigger trg_normalize_admin_user_row
  before insert or update of email, user_id
  on public.admin_users
  for each row
  execute function public.normalize_admin_user_row();

-- ============================================================================
-- 3. HOME PAGE & CLINIC CONTACT / SETTINGS
-- ============================================================================

create table if not exists public.home_content (
  id text primary key default 'default' check (id = 'default'),
  tagline text not null,
  headline_top text not null,
  headline_accent text not null,
  headline_bottom text not null,
  subtext text not null,
  happy_patients_count text not null,
  years_of_care text not null,
  next_available_time text not null,
  intro_title text not null,
  intro_description text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.clinic_contact (
  id text primary key default 'default' check (id = 'default'),
  name text not null,
  phone_display text not null,
  phone_href text not null,
  landline_display text not null,
  whatsapp_number text not null,
  whatsapp_message text not null,
  email text not null,
  address text not null,
  short_address text not null,
  maps_url text not null,
  directions_url text not null,
  map_embed_code text not null default '',
  hours jsonb not null default '[]'::jsonb check (jsonb_typeof(hours) = 'array'),
  holidays jsonb not null default '[]'::jsonb check (jsonb_typeof(holidays) = 'array'),
  time_slots jsonb not null default '[]'::jsonb check (jsonb_typeof(time_slots) = 'array'),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 4. ABOUT PAGE — DOCTORS, NURSES & MEDICAL STAFF
-- ============================================================================

create table if not exists public.doctors (
  id text primary key,
  name text not null check (char_length(trim(name)) >= 2),
  role text not null,
  specialty text not null,
  experience_years integer not null default 0 check (experience_years >= 0),
  qualifications text[] not null default '{}',
  education text[] not null default '{}',
  languages text[] not null default '{}',
  intro text not null,
  philosophy text not null,
  image text not null,
  availability text not null,
  fee text not null,
  initials text not null,
  is_lead boolean not null default false,
  service_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_doctors_is_lead on public.doctors(is_lead desc);

create table if not exists public.staff_members (
  id text primary key,
  staff_type text not null check (staff_type in ('nurse', 'medical_staff')),
  name text not null check (char_length(trim(name)) >= 2),
  role text not null,
  department text not null,
  qualification text not null,
  experience_years integer not null default 0 check (experience_years >= 0),
  shift text not null,
  bio text not null,
  initials text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_staff_members_type on public.staff_members(staff_type);

-- ============================================================================
-- 5. SERVICES PAGE — MEDICAL SERVICES
-- ============================================================================

create table if not exists public.services (
  id text primary key,
  number text not null,
  title text not null check (char_length(trim(title)) >= 2),
  short_description text not null,
  full_description text not null,
  category text not null check (category in ('Primary Care', 'Specialty', 'Diagnostics', 'Digital')),
  duration text not null,
  fee text not null,
  included text[] not null default '{}',
  recommended_doctor_id text references public.doctors(id) on update cascade on delete set null,
  image text,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_number on public.services(number);
create index if not exists idx_services_hidden on public.services(hidden);
create index if not exists idx_services_recommended_doctor on public.services(recommended_doctor_id);

-- ============================================================================
-- 6. CLINIC PAGE (SPACES GALLERY) & BLOG PAGE
-- ============================================================================

create table if not exists public.clinic_spaces (
  id text primary key,
  title text not null,
  zone text not null,
  description text not null,
  image text not null,
  highlights text[] not null default '{}',
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_clinic_spaces_hidden on public.clinic_spaces(hidden);

create table if not exists public.blog_articles (
  id text primary key,
  title text not null,
  category text not null check (category in ('Health Tips', 'Common Diseases', 'Health Awareness', 'Medical Articles')),
  author text not null,
  author_role text not null,
  date text not null,
  read_time text not null,
  excerpt text not null,
  takeaways text[] not null default '{}',
  content text[] not null default '{}',
  image text,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_articles_hidden on public.blog_articles(hidden);

-- ============================================================================
-- 7. APPOINTMENTS, PATIENT REVIEWS & CONTACT MESSAGES
-- ============================================================================

create table if not exists public.appointments (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  patient_name text not null check (char_length(trim(patient_name)) >= 2),
  phone_number text not null check (char_length(trim(phone_number)) >= 7),
  doctor_id text references public.doctors(id) on update cascade on delete set null,
  service_id text references public.services(id) on update cascade on delete set null,
  appointment_date date not null,
  appointment_time text not null check (char_length(trim(appointment_time)) >= 1),
  notes text,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_user_id on public.appointments(user_id);
create index if not exists idx_appointments_doctor_id on public.appointments(doctor_id);
create index if not exists idx_appointments_service_id on public.appointments(service_id);
create index if not exists idx_appointments_date on public.appointments(appointment_date);
create index if not exists idx_appointments_status on public.appointments(status);
create index if not exists idx_appointments_created_at on public.appointments(created_at desc);

create or replace function public.normalize_appointment_refs()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.doctor_id is not null and (
    trim(new.doctor_id) = ''
    or not exists (select 1 from public.doctors d where d.id = new.doctor_id)
  ) then
    new.doctor_id := null;
  end if;

  if new.service_id is not null and (
    trim(new.service_id) = ''
    or not exists (select 1 from public.services s where s.id = new.service_id)
  ) then
    new.service_id := null;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_normalize_appointment_refs on public.appointments;
create trigger trg_normalize_appointment_refs
  before insert or update of doctor_id, service_id
  on public.appointments
  for each row
  execute function public.normalize_appointment_refs();

create table if not exists public.patient_reviews (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  patient_name text not null check (char_length(trim(patient_name)) >= 2),
  initials text not null,
  service text not null,
  doctor_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) >= 5),
  review_date text not null,
  permission_granted boolean not null default false,
  avatar_image text,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_patient_reviews_user_id on public.patient_reviews(user_id);
create index if not exists idx_patient_reviews_hidden on public.patient_reviews(hidden);

create table if not exists public.contact_messages (
  id text primary key default ('msg-' || replace(gen_random_uuid()::text, '-', '')),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  phone text,
  email text,
  message text not null check (char_length(trim(message)) >= 6),
  status text not null default 'New' check (status in ('New', 'Replied', 'Resolved')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_user_id on public.contact_messages(user_id);
create index if not exists idx_contact_messages_status on public.contact_messages(status);
create index if not exists idx_contact_messages_created_at on public.contact_messages(created_at desc);

-- ============================================================================
-- 8. PATIENT LOGINS & ADMIN AUTH SYNC (FROM SUPABASE AUTH)
-- ============================================================================

create table if not exists public.patient_logins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text not null unique check (email = lower(trim(email))),
  full_name text not null,
  phone text,
  status text not null default 'Pending Verification' check (status in ('Signed In', 'Pending Verification')),
  login_count integer not null default 1 check (login_count >= 1),
  first_seen_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

create index if not exists idx_patient_logins_email on public.patient_logins(lower(email));
create index if not exists idx_patient_logins_last_login on public.patient_logins(last_login_at desc);

create or replace function public.sync_auth_user_to_patient_logins()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_email text;
  v_name text;
  v_phone text;
  v_status text;
begin
  if new.email is null or trim(new.email) = '' then
    return new;
  end if;

  v_email := lower(trim(new.email));
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(v_email, '@', 1)
  );
  v_phone := nullif(trim(new.raw_user_meta_data ->> 'phone'), '');
  v_status := case
    when new.email_confirmed_at is not null then 'Signed In'
    else 'Pending Verification'
  end;

  update public.patient_logins
  set
    user_id = coalesce(user_id, new.id),
    email = v_email,
    full_name = coalesce(nullif(v_name, ''), full_name),
    phone = coalesce(v_phone, phone),
    status = v_status,
    login_count = case
      when tg_op = 'UPDATE' and new.last_sign_in_at is distinct from old.last_sign_in_at
        then login_count + 1
      else login_count
    end,
    last_login_at = coalesce(new.last_sign_in_at, now())
  where user_id = new.id
     or (user_id is null and lower(email) = v_email);

  if not found then
    insert into public.patient_logins (
      user_id, email, full_name, phone, status, login_count, first_seen_at, last_login_at
    )
    values (
      new.id, v_email, v_name, v_phone, v_status, 1, now(), coalesce(new.last_sign_in_at, now())
    )
    on conflict (email) do update set
      user_id = excluded.user_id,
      full_name = coalesce(nullif(excluded.full_name, ''), public.patient_logins.full_name),
      phone = coalesce(excluded.phone, public.patient_logins.phone),
      status = excluded.status,
      login_count = case
        when tg_op = 'UPDATE' and new.last_sign_in_at is distinct from old.last_sign_in_at
          then public.patient_logins.login_count + 1
        else public.patient_logins.login_count
      end,
      last_login_at = coalesce(new.last_sign_in_at, now());
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_sync_patient_logins on auth.users;
create trigger on_auth_user_sync_patient_logins
  after insert or update of email, email_confirmed_at, last_sign_in_at, raw_user_meta_data
  on auth.users
  for each row
  execute function public.sync_auth_user_to_patient_logins();

-- Automatically link user_id in admin_users when an invited admin confirms their email
create or replace function public.sync_auth_user_to_admin_users()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if new.email is null or trim(new.email) = '' or new.email_confirmed_at is null then
    return new;
  end if;

  update public.admin_users
  set user_id = new.id
  where lower(email) = lower(trim(new.email))
    and (user_id is null or user_id = new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_sync_admin_users on auth.users;
create trigger on_auth_user_sync_admin_users
  after insert or update of email, email_confirmed_at
  on auth.users
  for each row
  execute function public.sync_auth_user_to_admin_users();

-- Backfill existing Supabase Auth users safely
insert into public.patient_logins (
  user_id, email, full_name, phone, status, login_count, first_seen_at, last_login_at
)
select
  u.id,
  lower(trim(u.email)),
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(lower(trim(u.email)), '@', 1)),
  nullif(trim(u.raw_user_meta_data ->> 'phone'), ''),
  case when u.email_confirmed_at is not null then 'Signed In' else 'Pending Verification' end,
  1,
  u.created_at,
  coalesce(u.last_sign_in_at, u.created_at)
from auth.users u
where u.email is not null
  and trim(u.email) <> ''
  and not exists (
    select 1
    from public.patient_logins pl
    where pl.user_id = u.id
       or lower(pl.email) = lower(trim(u.email))
  );

-- ============================================================================
-- 9. UPDATED_AT TRIGGERS
-- ============================================================================

do $$
declare
  t text;
begin
  foreach t in array array[
    'admin_users', 'home_content', 'clinic_contact', 'doctors', 'staff_members',
    'services', 'clinic_spaces', 'blog_articles', 'appointments',
    'patient_reviews', 'contact_messages'
  ]
  loop
    execute format('drop trigger if exists set_updated_at_%I on public.%I;', t, t);
    execute format(
      'create trigger set_updated_at_%I before update on public.%I for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end;
$$;

-- ============================================================================
-- 10. AUTHORIZATION FUNCTIONS & ADMIN BOOTSTRAP HELPER
-- ============================================================================

create or replace function public.is_clinic_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select
    auth.uid() is not null
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'super_admin')
      or exists (
        select 1
        from public.admin_users a
        join auth.users u on u.id = auth.uid()
        where a.is_active = true
          and u.email_confirmed_at is not null
          and (
            a.user_id = auth.uid()
            or (a.user_id is null and lower(a.email) = lower(coalesce(u.email, '')))
          )
      )
    );
$$;

create or replace function public.is_clinic_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select
    auth.uid() is not null
    and (
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'super_admin'
      or exists (
        select 1
        from public.admin_users a
        join auth.users u on u.id = auth.uid()
        where a.is_active = true
          and a.role = 'Super Admin'
          and u.email_confirmed_at is not null
          and (
            a.user_id = auth.uid()
            or (a.user_id is null and lower(a.email) = lower(coalesce(u.email, '')))
          )
      )
    );
$$;

-- Service-role / SQL Editor only helper to register or promote an admin without hardcoding emails
create or replace function public.grant_clinic_admin(
  p_email text,
  p_full_name text default null,
  p_role text default 'Super Admin'
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_email text;
  v_user_id uuid;
  v_name text;
  v_admin_id uuid;
begin
  v_email := lower(trim(coalesce(p_email, '')));
  if v_email = '' or position('@' in v_email) <= 1 then
    raise exception 'A valid email address is required.';
  end if;

  if p_role not in ('Super Admin', 'Clinic Admin', 'Staff') then
    raise exception 'Invalid role: %. Must be Super Admin, Clinic Admin, or Staff.', p_role;
  end if;

  select u.id
  into v_user_id
  from auth.users u
  where lower(u.email) = v_email
  limit 1;

  v_name := coalesce(nullif(trim(p_full_name), ''), split_part(v_email, '@', 1));
  if char_length(v_name) < 2 then
    v_name := 'Clinic Admin';
  end if;

  insert into public.admin_users (user_id, email, full_name, role, is_active)
  values (v_user_id, v_email, v_name, p_role, true)
  on conflict (email) do update set
    user_id = coalesce(excluded.user_id, public.admin_users.user_id),
    full_name = coalesce(nullif(trim(p_full_name), ''), public.admin_users.full_name),
    role = excluded.role,
    is_active = true
  returning id into v_admin_id;

  return v_admin_id;
end;
$$;

-- ============================================================================
-- 11. ROW LEVEL SECURITY (RLS) & TABLE PERMISSIONS
-- ============================================================================

alter table public.admin_users enable row level security;
alter table public.home_content enable row level security;
alter table public.clinic_contact enable row level security;
alter table public.doctors enable row level security;
alter table public.staff_members enable row level security;
alter table public.services enable row level security;
alter table public.clinic_spaces enable row level security;
alter table public.blog_articles enable row level security;
alter table public.appointments enable row level security;
alter table public.patient_reviews enable row level security;
alter table public.contact_messages enable row level security;
alter table public.patient_logins enable row level security;

-- Admin directory: admins can view own row; only Super Admin can list/add/edit/delete admins
drop policy if exists "Admin manage admin_users" on public.admin_users;
drop policy if exists "Admin read admin_users" on public.admin_users;
create policy "Admin read admin_users" on public.admin_users
  for select using (auth.uid() = user_id or public.is_clinic_super_admin());

drop policy if exists "Super admin insert admin_users" on public.admin_users;
create policy "Super admin insert admin_users" on public.admin_users
  for insert with check (public.is_clinic_super_admin());

drop policy if exists "Super admin update admin_users" on public.admin_users;
create policy "Super admin update admin_users" on public.admin_users
  for update using (public.is_clinic_super_admin()) with check (public.is_clinic_super_admin());

drop policy if exists "Super admin delete admin_users" on public.admin_users;
create policy "Super admin delete admin_users" on public.admin_users
  for delete using (public.is_clinic_super_admin());

-- Public catalog & CMS reads (hidden items visible only to admins)
drop policy if exists "Public read home_content" on public.home_content;
create policy "Public read home_content" on public.home_content for select using (true);

drop policy if exists "Public read clinic_contact" on public.clinic_contact;
create policy "Public read clinic_contact" on public.clinic_contact for select using (true);

drop policy if exists "Public read doctors" on public.doctors;
create policy "Public read doctors" on public.doctors for select using (true);

drop policy if exists "Public read staff_members" on public.staff_members;
create policy "Public read staff_members" on public.staff_members for select using (true);

drop policy if exists "Public read services" on public.services;
create policy "Public read services" on public.services for select using (not hidden or public.is_clinic_admin());

drop policy if exists "Public read clinic_spaces" on public.clinic_spaces;
create policy "Public read clinic_spaces" on public.clinic_spaces for select using (not hidden or public.is_clinic_admin());

drop policy if exists "Public read blog_articles" on public.blog_articles;
create policy "Public read blog_articles" on public.blog_articles for select using (not hidden or public.is_clinic_admin());

drop policy if exists "Public read patient_reviews" on public.patient_reviews;
create policy "Public read patient_reviews" on public.patient_reviews
  for select using ((not hidden and permission_granted) or auth.uid() = user_id or public.is_clinic_admin());

-- Admin-only CMS writes
drop policy if exists "Admin write home_content" on public.home_content;
create policy "Admin write home_content" on public.home_content for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin write clinic_contact" on public.clinic_contact;
create policy "Admin write clinic_contact" on public.clinic_contact for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin write doctors" on public.doctors;
create policy "Admin write doctors" on public.doctors for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin write staff_members" on public.staff_members;
create policy "Admin write staff_members" on public.staff_members for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin write services" on public.services;
create policy "Admin write services" on public.services for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin write clinic_spaces" on public.clinic_spaces;
create policy "Admin write clinic_spaces" on public.clinic_spaces for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin write blog_articles" on public.blog_articles;
create policy "Admin write blog_articles" on public.blog_articles for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

-- Appointments (ownership-safe insert, own/admin select, own/admin delete, admin update)
drop policy if exists "Public submit appointments" on public.appointments;
create policy "Public submit appointments" on public.appointments
  for insert
  with check (
    public.is_clinic_admin()
    or (
      (
        (auth.uid() is null and user_id is null)
        or (auth.uid() is not null and (user_id is null or user_id = auth.uid()))
      )
      and status = 'Pending'
    )
  );

drop policy if exists "View own or admin appointments" on public.appointments;
create policy "View own or admin appointments" on public.appointments
  for select using ((user_id is not null and auth.uid() = user_id) or public.is_clinic_admin());

drop policy if exists "Admin manage appointments" on public.appointments;
create policy "Admin manage appointments" on public.appointments
  for update using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin delete appointments" on public.appointments;
create policy "Admin delete appointments" on public.appointments
  for delete using ((user_id is not null and auth.uid() = user_id) or public.is_clinic_admin());

-- Patient reviews (ownership-safe & unhidden insert, admin moderation)
drop policy if exists "Public submit patient_reviews" on public.patient_reviews;
create policy "Public submit patient_reviews" on public.patient_reviews
  for insert
  with check (
    public.is_clinic_admin()
    or (
      (
        (auth.uid() is null and user_id is null)
        or (auth.uid() is not null and (user_id is null or user_id = auth.uid()))
      )
      and hidden = false
    )
  );

drop policy if exists "Admin manage patient_reviews" on public.patient_reviews;
create policy "Admin manage patient_reviews" on public.patient_reviews
  for update using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin delete patient_reviews" on public.patient_reviews;
create policy "Admin delete patient_reviews" on public.patient_reviews
  for delete using (public.is_clinic_admin());

-- Patient logins directory (managed exclusively by auth.users trigger; own/admin read, admin delete)
drop policy if exists "Own or admin read patient_logins" on public.patient_logins;
create policy "Own or admin read patient_logins" on public.patient_logins
  for select using ((user_id is not null and auth.uid() = user_id) or public.is_clinic_admin());

drop policy if exists "Admin delete patient_logins" on public.patient_logins;
create policy "Admin delete patient_logins" on public.patient_logins
  for delete using (public.is_clinic_admin());

-- Contact messages (ownership-safe & New-only insert, admin-only read/update/delete)
drop policy if exists "Public submit contact_messages" on public.contact_messages;
create policy "Public submit contact_messages" on public.contact_messages
  for insert
  with check (
    public.is_clinic_admin()
    or (
      (
        (auth.uid() is null and user_id is null)
        or (auth.uid() is not null and (user_id is null or user_id = auth.uid()))
      )
      and status = 'New'
      and admin_notes is null
    )
  );

drop policy if exists "Admin read contact_messages" on public.contact_messages;
create policy "Admin read contact_messages" on public.contact_messages
  for select using (public.is_clinic_admin());

drop policy if exists "Admin update contact_messages" on public.contact_messages;
create policy "Admin update contact_messages" on public.contact_messages
  for update using (public.is_clinic_admin()) with check (public.is_clinic_admin());

drop policy if exists "Admin delete contact_messages" on public.contact_messages;
create policy "Admin delete contact_messages" on public.contact_messages
  for delete using (public.is_clinic_admin());

-- Explicit least-privilege role grants
grant usage on schema public to anon, authenticated, service_role;

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Public catalog & CMS tables (anon read, authenticated CRUD gated by RLS)
grant select on
  public.home_content,
  public.clinic_contact,
  public.doctors,
  public.staff_members,
  public.services,
  public.clinic_spaces,
  public.blog_articles
to anon, authenticated;

grant insert, update, delete on
  public.home_content,
  public.clinic_contact,
  public.doctors,
  public.staff_members,
  public.services,
  public.clinic_spaces,
  public.blog_articles
to authenticated;

-- Admin directory: authenticated only (never exposed to anon)
grant select, insert, update, delete on public.admin_users to authenticated;

-- Submissions & directories (RLS controls row access cleanly without 403 noise)
grant select, insert on public.appointments, public.patient_reviews to anon, authenticated;
grant update, delete on public.appointments, public.patient_reviews to authenticated;

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

grant select on public.patient_logins to anon, authenticated;
grant delete on public.patient_logins to authenticated;

-- Function execution permissions
revoke all on function public.grant_clinic_admin(text, text, text) from public, anon, authenticated;
grant execute on function public.grant_clinic_admin(text, text, text) to service_role;
grant execute on function public.is_clinic_admin() to anon, authenticated, service_role;
grant execute on function public.is_clinic_super_admin() to anon, authenticated, service_role;

-- ============================================================================
-- 12. ACTIVE WEBSITE DATA SEED (IDEMPOTENT)
-- ============================================================================

insert into public.home_content (
  id, tagline, headline_top, headline_accent, headline_bottom, subtext,
  happy_patients_count, years_of_care, next_available_time, intro_title, intro_description
) values (
  'default',
  'Better Care. Brighter Tomorrows.',
  'Healthcare',
  'Made',
  'Human',
  'Accessible. Affordable. Personalized healthcare for you and your loved ones.',
  '20k+',
  '14+',
  'Today 2:30 PM',
  'Modern medicine shaped around calm, unhurried care.',
  'We created our clinic so visiting a doctor feels reassuring from the moment you step inside. With experienced specialists, same-day in-house blood diagnostics, serene sunlit waiting lounges, and seamless online consultations, your family’s health is always in attentive hands.'
) on conflict (id) do nothing;

insert into public.clinic_contact (
  id, name, phone_display, phone_href, landline_display, whatsapp_number,
  whatsapp_message, email, address, short_address, maps_url, directions_url,
  map_embed_code, hours, holidays, time_slots
) values (
  'default',
  'Dr. Saleem Tabani Clinic',
  '+92 300 456 7890',
  'tel:+923004567890',
  '+92 42 3578 2410',
  '923004567890',
  'Hello Dr. Saleem Tabani Clinic, I would like to ask about an appointment.',
  'care@carelyclinic.com',
  'Suite 204, Emerald Medical Plaza, Gulberg III, Lahore, Pakistan',
  'Gulberg III, Lahore',
  'https://www.google.com/maps/search/?api=1&query=Gulberg+III+Lahore+Pakistan',
  'https://www.google.com/maps/dir/?api=1&destination=Gulberg+III+Lahore+Pakistan',
  '<iframe src="https://maps.google.com/maps?q=Gulberg+III+Lahore&output=embed"></iframe>',
  '[{"day":"Monday – Friday","time":"08:30 AM – 09:00 PM"},{"day":"Saturday","time":"09:00 AM – 06:00 PM"},{"day":"Sunday","time":"10:00 AM – 03:00 PM (On-Call & Lab)"}]'::jsonb,
  '[{"id":"hol-1","date":"2026-12-25","reason":"Public Holiday (On-Call Emergency Only)"},{"id":"hol-2","date":"2027-01-01","reason":"New Year''s Day — Evening Clinic Open"}]'::jsonb,
  '[{"group":"Morning","slots":["09:00 AM","09:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM"]},{"group":"Afternoon","slots":["01:30 PM","02:00 PM","02:30 PM","03:30 PM","04:00 PM","04:30 PM"]},{"group":"Evening","slots":["05:30 PM","06:00 PM","06:30 PM","07:00 PM","07:30 PM","08:00 PM"]}]'::jsonb
) on conflict (id) do nothing;

insert into public.doctors (
  id, name, role, specialty, experience_years, qualifications, education, languages,
  intro, philosophy, image, availability, fee, initials, is_lead, service_ids
) values
(
  'dr-sara-khan',
  'Dr. Saleem Tabani',
  'Chief Physician & Lead Cardiologist',
  'Cardiology & Internal Medicine',
  14,
  array['MBBS','MD (Internal Medicine)','FCPS (Cardiology)','FACC'],
  array['Fellowship in Preventive Cardiology — Harvard Medical Affiliates, Boston','FCPS in Cardiology — College of Physicians & Surgeons Pakistan','MBBS (Distinction) — King Edward Medical University, Lahore'],
  array['English','Urdu','Punjabi'],
  'Dr. Saleem Tabani founded his clinic with a simple conviction: good medicine begins with unhurried listening. Over fourteen years in tertiary hospitals and outpatient care, he has helped thousands of families prevent heart disease, manage chronic conditions calmly, and understand every step of their treatment.',
  'Patients deserve plain answers, warm rooms, and a care plan built around their real life — never rushed ten-minute checklists.',
  '/assets/aistudio/Confident_Doctor_Portrait_Cutout_51da681c.png',
  'Mon – Sat · 09:30 AM – 05:00 PM',
  'PKR 3,000',
  'ST',
  true,
  array['heart-checkup','general-checkup','online-consultation']
),
(
  'dr-omar-siddiqui',
  'Dr. Omar Siddiqui',
  'Senior Consultant Pediatrician',
  'Child Healthcare & Immunization',
  11,
  array['MBBS','DCH','FCPS (Pediatrics)'],
  array['FCPS in Pediatrics — Aga Khan University Hospital','Diploma in Child Health — University of Health Sciences','MBBS — Allama Iqbal Medical College'],
  array['English','Urdu'],
  'Known by parents for his gentle patience and reassuring humor, Dr. Omar guides newborns, toddlers, and teenagers through growth milestones, seasonal illnesses, allergy management, and timely immunizations.',
  'When a child walks out smiling instead of afraid, we have already done half the healing.',
  '/src/assets/images/service_consultation_care_1798022758899.jpg',
  'Mon – Sat · 10:00 AM – 07:00 PM',
  'PKR 2,500',
  'OS',
  false,
  array['child-healthcare','general-checkup','online-consultation']
),
(
  'dr-ayesha-malik',
  'Dr. Ayesha Malik',
  'Consultant Dermatologist',
  'Clinical & Cosmetic Dermatology',
  9,
  array['MBBS','FCPS (Dermatology)','Dip. Derm (UK)'],
  array['Diploma in Clinical Dermatology — Queen Mary University of London','FCPS Dermatology — Services Institute of Medical Sciences','MBBS — Fatima Jinnah Medical University'],
  array['English','Urdu'],
  'Dr. Ayesha specializes in evidence-based skin care for acne, eczema, pigmentation, scalp health, and allergies. She favors gentle, science-backed regimens over harsh or unnecessary procedures.',
  'Healthy skin takes clarity, patience, and gentle consistency tailored to your climate and biology.',
  '/src/assets/images/hero_doctor_patient_1798022758605.jpg',
  'Tue – Sat · 11:00 AM – 06:30 PM',
  'PKR 2,800',
  'AM',
  false,
  array['skin-treatment','online-consultation']
),
(
  'dr-bilal-hussain',
  'Dr. Bilal Hussain',
  'Family Medicine & Diagnostics Lead',
  'General Checkups & Lab Medicine',
  12,
  array['MBBS','MRCGP (Int.)','MSc Clinical Diagnostics'],
  array['MSc Clinical Diagnostics — University of Manchester','MRCGP International — Royal College of General Practitioners','MBBS — Army Medical College'],
  array['English','Urdu','Punjabi'],
  'Dr. Bilal oversees annual preventive health screens, diabetes and thyroid management, and our in-house diagnostic blood testing lab so patients receive fast, accurately interpreted results under one roof.',
  'Numbers on a lab report only matter when a doctor explains clearly what to do next.',
  '/src/assets/images/clinic_medical_equipment_1798022758110.jpg',
  'Mon – Sun · 08:30 AM – 04:30 PM',
  'PKR 2,000',
  'BH',
  false,
  array['general-checkup','blood-tests','online-consultation']
) on conflict (id) do nothing;

insert into public.staff_members (
  id, staff_type, name, role, department, qualification, experience_years, shift, bio, initials
) values
('nurse-sadia-rehman','nurse','Sister Sadia Rehman','Head Charge Nurse','General & Outpatient Wing','BSN, RN',10,'Mon – Sat · 08:30 AM – 04:30 PM','Leads daily patient triage, post-consultation care, and calm bedside monitoring across all outpatient rooms.','SR'),
('nurse-hira-nadeem','nurse','Nurse Hira Nadeem','Pediatric & Immunization Nurse','Child Healthcare Suite','BSc Nursing, RN',7,'Mon – Sat · 09:30 AM – 05:30 PM','Specializes in gentle newborn handling, childhood vaccination schedules, and reassuring parent guidance.','HN'),
('nurse-kamran-tariq','nurse','Nurse Kamran Tariq','Triage & Emergency Nurse','First Aid & Monitoring','Diploma in Nursing, RN',8,'Mon – Sat · 01:00 PM – 09:00 PM','Handles vital sign assessments, IV therapy, wound dressing, and immediate stabilization care during evening hours.','KT'),
('nurse-mehwish-iqbal','nurse','Nurse Mehwish Iqbal','Cardiology & ECG Nurse','Heart Care Unit','BSN, RN',6,'Mon – Fri · 09:00 AM – 05:00 PM','Prepares patients comfortably for resting ECGs, blood pressure tracking, and cardiac follow-up check-ins.','MI'),
('staff-imran-qasim','medical_staff','Imran Qasim','Senior Lab Technologist','In-House Blood Diagnostics','MSc MLT',9,'Mon – Sun · 08:30 AM – 04:30 PM','Oversees accurate sample processing for CBC, HbA1c, thyroid, lipid, and vitamin panels with same-day digital reporting.','IQ'),
('staff-amina-zubair','medical_staff','Amina Zubair','ECG & Ultrasound Technician','Diagnostic Imaging Suite','BSc Medical Imaging',6,'Mon – Sat · 09:30 AM – 05:30 PM','Performs high-clarity Doppler ultrasounds and digital diagnostic imaging with attentive patient privacy.','AZ'),
('staff-fahad-riaz','medical_staff','Fahad Riaz','Licensed Clinical Pharmacist','Adjacent Clinic Pharmacy','Pharm-D',8,'Mon – Sat · 09:00 AM – 09:00 PM','Verifies every prescription, explains clear dosage instructions, and maintains temperature-controlled genuine medicines.','FR'),
('staff-sana-javed','medical_staff','Sana Javed','Patient Care Coordinator','Reception & Appointments','BS Healthcare Management',5,'Mon – Sat · 08:30 AM – 05:00 PM','Coordinates scheduling, WhatsApp inquiries, follow-up reminders, and warm front-desk check-ins for every visitor.','SJ')
on conflict (id) do nothing;

insert into public.services (
  id, number, title, short_description, full_description, category, duration, fee, included, recommended_doctor_id, image
) values
('general-checkup','01','General Checkup','Complete head-to-toe physical exams, vitals monitoring, and preventive wellness planning for adults and seniors.','An unhurried 30-minute consultation covering blood pressure, oxygen saturation, medical history review, lifestyle screening, and tailored preventive advice to keep small issues from becoming serious.','Primary Care','30 mins','PKR 2,000',array['Full physical & vitals assessment','Blood pressure, pulse & BMI screening','Chronic condition & medication review','Written wellness plan & follow-up notes'],'dr-bilal-hussain','/src/assets/images/hero_doctor_patient_1798022758605.jpg'),
('heart-checkup','02','Heart Checkup','Preventive and diagnostic cardiology led by Dr. Saleem Tabani with resting ECG and echocardiography.','Targeted cardiovascular evaluations for chest discomfort, palpitations, hypertension, cholesterol risk, and family history of heart disease — supported by modern in-clinic digital ECG and Doppler ultrasound.','Specialty','45 mins','PKR 3,500',array['12-lead digital resting ECG','Cardiologist consultation & risk scoring','Lipid & blood pressure assessment','Personalized diet & cardiac fitness roadmap'],'dr-sara-khan','/src/assets/images/clinic_medical_equipment_1798022758110.jpg'),
('skin-treatment','03','Skin Treatment','Evidence-based dermatology for acne, eczema, allergies, pigmentation, and hair or scalp care.','Personalized medical dermatology addressing acute rashes and long-term skin conditions with gentle, clinically proven prescriptions and straightforward morning-to-night care routines.','Specialty','25 mins','PKR 2,800',array['Close dermatoscopic skin & scalp exam','Allergy, acne & eczema diagnosis','Custom climate-friendly skincare regimen','Safe medical prescriptions & review plan'],'dr-ayesha-malik',null),
('child-healthcare','04','Child Healthcare','Gentle newborn visits, growth tracking, vaccinations, and sick-child care in a calm family-friendly room.','Designed around children and reassuring for parents. We handle routine developmental milestones, immunization schedules, nutrition guidance, ear and chest infections, and pediatric allergies.','Primary Care','30 mins','PKR 2,500',array['Height, weight & milestone charting','WHO-aligned vaccination guidance','Fever, cough & allergy treatment','Parent nutrition & sleep consultation'],'dr-omar-siddiqui','/src/assets/images/service_consultation_care_1798022758899.jpg'),
('blood-tests','05','Blood Tests','Accurate in-house pathology lab offering CBC, diabetes, thyroid, vitamin, and full lipid panels.','Gentle sample collection in our sunlit lab room with same-day digital report delivery and clear doctor interpretation so you never leave guessing over confusing reference ranges.','Diagnostics','15 mins','From PKR 950',array['CBC, HbA1c, fasting glucose & lipid profiles','Thyroid (TSH, T3, T4) & Vitamin D / B12','Same-day digital PDF report delivery','Hygienic single-use painless collection'],'dr-bilal-hussain','/src/assets/images/clinic_medical_equipment_1798022758110.jpg'),
('online-consultation','06','Online Consultation','Private HD video consultations with our doctors from the comfort of home, with digital prescriptions.','Skip the commute for follow-ups, lab report discussions, mild illnesses, and second opinions. Connect smoothly by video and receive a signed digital prescription directly after your session.','Digital','20 mins','PKR 1,800',array['Private encrypted video appointment','Digital lab report & scan review','Instant signed e-prescription PDF','48-hour follow-up message support'],'dr-sara-khan',null)
on conflict (id) do nothing;

insert into public.clinic_spaces (
  id, title, zone, description, image, highlights
) values
('building','Clinic Building & Entrance','Exterior & Arrival','A serene limestone and glass medical plaza framed by olive trees and step-free accessible walkways, designed to feel welcoming from the very first moment.','/assets/aistudio/Cream_Two-Storey_House_with_Rooftop_Plants_47cf6c7f.png',array['Step-free wheelchair entrance','Dedicated patient parking','Shaded drop-off bay']),
('reception','Reception Desk','Ground Floor Arrival','Warm oak architecture and calm front-desk coordinators make check-in effortless, with paperless digital registration and transparent waiting times.','/src/assets/images/clinic_reception_lobby_1798022757882.jpg',array['Fast digital check-in','Bilingual care coordinators','Transparent fee guidance']),
('waiting-room','Calm Waiting Lounge','Patient Comfort','Natural daylight, soft sage armchairs, gentle acoustics, and filtered herbal tea replace the harsh fluorescent feel of conventional hospital corridors.','/src/assets/images/clinic_reception_lobby_1798022757882.jpg',array['Natural sunlit seating','Quiet family zone','Free Wi-Fi & refreshments']),
('equipment','Diagnostic & Cardiology Suite','Medical Equipment','Hospital-grade digital ECG, Doppler ultrasound, calibrated vitals monitors, and sterile single-use tools deliver fast, dependable results in one serene room.','/src/assets/images/clinic_medical_equipment_1798022758110.jpg',array['Digital 12-lead ECG system','Color Doppler ultrasound','Hospital-grade sterilization'])
on conflict (id) do nothing;

insert into public.blog_articles (
  id, title, category, author, author_role, date, read_time, excerpt, takeaways, content, image
) values
('morning-heart-habits','Five quiet morning habits that protect your heart after 30','Health Tips','Dr. Saleem Tabani','Lead Cardiologist','March 12, 2026','4 min read','Heart protection rarely requires dramatic overhauls. Small, repeatable morning choices lower blood pressure and resting heart rate steadily over months.',array['A 15-minute brisk walk after breakfast improves blood sugar and arterial flexibility.','Checking resting blood pressure once a week establishes a reliable personal baseline.','Replacing sugary morning tea with unsweetened chai or warm lemon water reduces triglyceride spikes.'],array['Most people think cardiovascular prevention starts only after a frightening lab result or family scare. In clinic, I see the opposite every week: adults who adopt calm, steady morning routines in their thirties and forties carry dramatically lower risk decades later.','Start with hydration before caffeine. Drinking a full glass of plain water within ten minutes of waking restores plasma volume after sleep and eases the morning surge in blood pressure that naturally occurs around sunrise.','Next, move your body gently before checking work messages. Even twelve to fifteen minutes of brisk walking in daylight helps regulate cortisol, lowers resting heart rate, and encourages deeper sleep later that night.','Finally, pay attention to quiet warning signs rather than shrugging them off. Unusual fatigue climbing stairs, mild jaw or shoulder tightness, or persistent nighttime palpitations deserve a simple resting ECG — reassurance is always worth twenty minutes.'],'/src/assets/images/hero_doctor_patient_1798022758605.jpg'),
('understanding-blood-pressure','High blood pressure: why it stays silent and how to track it accurately','Common Diseases','Dr. Bilal Hussain','Family Medicine Lead','February 27, 2026','5 min read','Hypertension rarely causes headaches or dizziness until levels climb dangerously. Learning proper home measurement prevents both missed diagnoses and false alarms.',array['Sit quietly for five full minutes with feet flat on the floor before pressing start.','Measure both morning and evening readings for seven days before making medication decisions.','Keep salt intake mindful by flavoring meals with herbs, lemon, garlic, and roasted cumin.'],array['One of the most common phrases I hear during routine checkups is: "Doctor, I feel completely fine, so my pressure must be normal." Unfortunately, blood pressure rarely announces itself through symptoms.','Accurate home monitoring removes the guesswork. Choose a validated upper-arm cuff rather than a wrist monitor. Rest your arm on a flat table at heart level, avoid coffee or brisk walking for thirty minutes beforehand, and record two readings one minute apart.','A single elevated reading after a stressful commute does not mean hypertension. What guides safe medical care is a consistent average over a full week — paired with lifestyle tweaks like daily walking, consistent sleep, and sodium awareness.'],'/src/assets/images/clinic_medical_equipment_1798022758110.jpg'),
('seasonal-child-immunity','Helping children stay resilient during seasonal weather shifts','Health Awareness','Dr. Omar Siddiqui','Senior Pediatrician','February 14, 2026','4 min read','Practical advice for parents on sleep rhythms, hydration, handwashing, and knowing exactly when a mild fever needs an in-person clinic check.',array['Regular sleep (9–11 hours for school-age children) is the single strongest immune stabilizer.','Antibiotics treat bacterial infections only — most seasonal colds recover with rest and fluids.','Seek prompt evaluation for labored breathing, persistent high fever over 3 days, or poor fluid intake.'],array['Every change of season brings a familiar wave of runny noses, sore throats, and anxious nights for parents. While most childhood viral illnesses are brief and build healthy immunity over time, knowing how to support recovery brings real calm at home.','Focus first on fluids and comfort rather than forcing full meals. Warm soups, water, ORS when needed, and cool-mist humidity keep airways comfortable while your child fights off the bug.','Always keep an eye on your child’s energy and breathing rather than the thermometer alone. A child who drinks fluids, plays intermittently, and breathes easily can usually be monitored safely at home with simple guidance.'],'/src/assets/images/service_consultation_care_1798022758899.jpg'),
('reading-annual-blood-panel','What your annual CBC, HbA1c, and Vitamin D numbers actually mean','Medical Articles','Dr. Bilal Hussain','Family Medicine Lead','January 29, 2026','6 min read','A clear, jargon-free guide to the three markers doctors review most often during preventive annual health screenings.',array['HbA1c reflects your average blood sugar over the past 90 days, catching pre-diabetes early.','Mild Vitamin D deficiency is remarkably common indoors and easily corrected with tailored dosing.','Always interpret lab results alongside your personal symptoms and prior year’s baseline.'],array['Opening a blood test PDF packed with abbreviations and reference arrows can feel intimidating. Yet three straightforward tests tell us an extraordinary amount about your day-to-day energy and long-term health.','A Complete Blood Count (CBC) checks red cells that carry oxygen, white cells that defend against infection, and platelets that help blood clot properly. Low hemoglobin or subtle iron depletion is a frequent hidden cause of afternoon fatigue.','HbA1c offers a calm, three-month snapshot of blood glucose without needing to worry about what you ate the evening before. Catching values in the pre-diabetic range lets simple nutrition and walking habits reverse risk naturally.','Finally, Vitamin D supports bone density, muscle recovery, and steady mood. Because modern indoor work limits gentle morning sunlight, routine screening ensures safe, targeted replenishment rather than blind over-supplementing.'],'/src/assets/images/clinic_reception_lobby_1798022757882.jpg')
on conflict (id) do nothing;

insert into public.patient_reviews (
  id, patient_name, initials, service, doctor_name, rating, comment, review_date, permission_granted, avatar_image
) values
('rev-1','Sarah Ahmed','SA','Heart Checkup','Dr. Saleem Tabani',5,'Dr. Saleem Tabani Clinic made my treatment journey smooth and stress-free. Dr. Saleem explained every ECG reading patiently without rushing me once. The doctors truly care.','February 2026',true,'/src/assets/images/doctor_sara_portrait_1798022758565.jpg'),
('rev-2','Tariq Mahmood','TM','General Checkup','Dr. Bilal Hussain',5,'Booked an annual checkup for my father. Everything ran on time, the blood test results came the same evening, and the clinic feels peaceful rather than overwhelming.','January 2026',true,null),
('rev-3','Hina & Usman Raza','HR','Child Healthcare','Dr. Omar Siddiqui',5,'Our four-year-old usually cries at clinics, but Dr. Omar had her laughing within two minutes. Thoughtful care from reception to follow-up call.','January 2026',true,null),
('rev-4','Zainab Farooq','ZF','Skin Treatment','Dr. Ayesha Malik',5,'After trying endless harsh creams elsewhere, Dr. Ayesha gave me a simple, affordable three-step routine. My eczema and sensitivity calmed down in under six weeks.','December 2025',true,null),
('rev-5','Kamran Qureshi','KQ','Online Consultation','Dr. Saleem Tabani',4,'Very convenient video consultation while traveling for work. My cholesterol report was reviewed thoroughly and the digital prescription arrived right after the call.','November 2025',true,null),
('rev-6','Nadia Siddique','NS','Blood Tests','Dr. Bilal Hussain',5,'Spotless lab room and completely painless blood draw. Having Dr. Bilal walk through the Vitamin D and thyroid numbers in plain English made all the difference.','November 2025',true,null)
on conflict (id) do nothing;

insert into public.appointments (
  id, patient_name, phone_number, doctor_id, service_id, appointment_date, appointment_time, notes, status
) values
('CRL-48120','Ahmed Khan','0301-1234567','dr-sara-khan','heart-checkup',current_date,'10:00 AM','Routine blood pressure and ECG follow-up','Pending'),
('CRL-48121','Fatima Zahra','0302-7654321','dr-bilal-hussain','general-checkup',current_date,'11:00 AM','Annual preventive checkup and CBC panel','Confirmed'),
('CRL-48122','Ali Raza','0303-9876543','dr-omar-siddiqui','child-healthcare',current_date + 1,'02:00 PM','Seasonal flu check & vaccination schedule','Pending'),
('CRL-48123','Sana Malik','0321-4455667','dr-ayesha-malik','skin-treatment',current_date - 1,'04:00 PM','Follow-up for eczema skincare regimen','Completed')
on conflict (id) do nothing;
