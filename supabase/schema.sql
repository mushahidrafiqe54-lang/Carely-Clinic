-- ============================================================================
-- Dr. Saleem Tabani Clinic — Complete Supabase SQL Schema + Full Website Data
-- Copy and paste this entire script into:
-- Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. HOME CONTENT & CLINIC CONTACT / SETTINGS
-- ============================================================================

create table if not exists public.home_content (
  id text primary key default 'default',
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
  id text primary key default 'default',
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
  hours jsonb not null default '[]'::jsonb,
  holidays jsonb not null default '[]'::jsonb,
  time_slots jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. DOCTORS, NURSES & MEDICAL STAFF
-- ============================================================================

create table if not exists public.doctors (
  id text primary key,
  name text not null,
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

create table if not exists public.staff_members (
  id text primary key,
  staff_type text not null check (staff_type in ('nurse', 'medical_staff')),
  name text not null,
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

-- ============================================================================
-- 3. MEDICAL SERVICES
-- ============================================================================

create table if not exists public.services (
  id text primary key,
  number text not null,
  title text not null,
  short_description text not null,
  full_description text not null,
  category text not null check (category in ('Primary Care', 'Specialty', 'Diagnostics', 'Digital')),
  duration text not null,
  fee text not null,
  included text[] not null default '{}',
  recommended_doctor_id text references public.doctors(id) on delete set null,
  image text,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 4. PHARMACY (TABLETS, SYRUPS, INJECTIONS)
-- ============================================================================

create table if not exists public.medicine_tablets (
  id text primary key,
  name text not null,
  category text not null check (category in ('Pain & Fever', 'Heart & BP', 'Allergy', 'Vitamins', 'Stomach')),
  form text not null check (form in ('Tablet', 'Capsule', 'Softgel')),
  strength text not null,
  pack_size text not null,
  price text not null,
  usage text not null,
  prescription text not null check (prescription in ('OTC', 'Prescription')),
  image text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.syrup_bottles (
  id text primary key,
  name text not null,
  purpose text not null,
  volume text not null,
  age_group text not null,
  flavor text not null,
  price text not null,
  dosage_note text not null,
  bottle_tone text not null check (bottle_tone in ('pine', 'sage', 'deep', 'mint')),
  prescription text not null check (prescription in ('OTC', 'Prescription')),
  image text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.injections (
  id text primary key,
  name text not null,
  category text not null check (category in ('Pain & Fever', 'Vitamin & Energy', 'Antibiotic', 'IV Infusion', 'Emergency', 'Vaccine')),
  route text not null,
  pack_size text not null,
  storage text not null,
  price text not null,
  usage text not null,
  prescription text not null check (prescription in ('Prescription', 'Clinic Administered')),
  image text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 5. CLINIC SPACES, VIDEOS & HEALTH BLOG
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

create table if not exists public.clinic_videos (
  id text primary key,
  title text not null,
  category text not null check (category in ('Clinic Tour', 'Heart Care', 'Medicine Tips', 'Child Care')),
  speaker text not null,
  speaker_role text not null,
  duration text not null,
  duration_sec integer not null default 60 check (duration_sec >= 0),
  description text not null,
  thumbnail text not null,
  source_type text not null check (source_type in ('reel', 'youtube', 'local')),
  youtube_id text,
  local_url text,
  slides jsonb not null default '[]'::jsonb,
  is_user_added boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

-- ============================================================================
-- 6. APPOINTMENTS, MEDICINE ORDERS & PATIENT REVIEWS
-- ============================================================================

create table if not exists public.appointments (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  patient_name text not null,
  phone_number text not null,
  doctor_id text not null,
  service_id text not null,
  appointment_date date not null,
  appointment_time text not null,
  notes text,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_date on public.appointments(appointment_date);
create index if not exists idx_appointments_status on public.appointments(status);

create table if not exists public.medicine_orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  product_id text not null,
  product_name text not null,
  product_kind text not null check (product_kind in ('Tablet', 'Syrup', 'Injection')),
  product_image text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  total_price numeric(10, 2) not null check (total_price >= 0),
  customer_name text not null,
  phone_number text not null,
  fulfillment text not null check (fulfillment in ('Clinic Pickup', 'Home Delivery')),
  address text,
  notes text,
  status text not null default 'Order Placed' check (status in ('Order Placed', 'Confirmed', 'Ready', 'Delivered', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_medicine_orders_status on public.medicine_orders(status);

create table if not exists public.patient_reviews (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  patient_name text not null,
  initials text not null,
  service text not null,
  doctor_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  review_date text not null,
  permission_granted boolean not null default false,
  avatar_image text,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 7. PATIENT LOGINS DIRECTORY (SYNCED FROM SUPABASE AUTH — NO PASSWORDS)
-- ============================================================================

create table if not exists public.patient_logins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  phone text,
  status text not null default 'Pending Verification' check (status in ('Signed In', 'Pending Verification')),
  login_count integer not null default 1 check (login_count >= 1),
  first_seen_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

create index if not exists idx_patient_logins_email on public.patient_logins(lower(email));

create or replace function public.sync_auth_user_to_patient_logins()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_phone text;
  v_status text;
begin
  if new.email is null then
    return new;
  end if;

  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(new.email, '@', 1)
  );
  v_phone := nullif(trim(new.raw_user_meta_data ->> 'phone'), '');
  v_status := case
    when new.email_confirmed_at is not null then 'Signed In'
    else 'Pending Verification'
  end;

  insert into public.patient_logins (
    user_id, email, full_name, phone, status, login_count, first_seen_at, last_login_at
  )
  values (
    new.id, new.email, v_name, v_phone, v_status, 1, now(), coalesce(new.last_sign_in_at, now())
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

  return new;
end;
$$;

drop trigger if exists on_auth_user_sync_patient_logins on auth.users;
create trigger on_auth_user_sync_patient_logins
  after insert or update of email_confirmed_at, last_sign_in_at, raw_user_meta_data
  on auth.users
  for each row
  execute function public.sync_auth_user_to_patient_logins();

-- Backfill any existing Supabase Auth users into patient_logins
insert into public.patient_logins (
  user_id, email, full_name, phone, status, login_count, first_seen_at, last_login_at
)
select
  u.id,
  u.email,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(u.email, '@', 1)),
  nullif(trim(u.raw_user_meta_data ->> 'phone'), ''),
  case when u.email_confirmed_at is not null then 'Signed In' else 'Pending Verification' end,
  1,
  u.created_at,
  coalesce(u.last_sign_in_at, u.created_at)
from auth.users u
where u.email is not null
on conflict (email) do nothing;

-- ============================================================================
-- 8. UPDATED_AT TRIGGERS
-- ============================================================================

do $$
declare
  t text;
begin
  foreach t in array array[
    'home_content', 'clinic_contact', 'doctors', 'staff_members', 'services',
    'medicine_tablets', 'syrup_bottles', 'injections', 'clinic_spaces',
    'clinic_videos', 'blog_articles', 'appointments', 'medicine_orders',
    'patient_reviews'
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
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

create or replace function public.is_clinic_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'abdullahwev6@gmail.com';
$$;

alter table public.home_content enable row level security;
alter table public.clinic_contact enable row level security;
alter table public.doctors enable row level security;
alter table public.staff_members enable row level security;
alter table public.services enable row level security;
alter table public.medicine_tablets enable row level security;
alter table public.syrup_bottles enable row level security;
alter table public.injections enable row level security;
alter table public.clinic_spaces enable row level security;
alter table public.clinic_videos enable row level security;
alter table public.blog_articles enable row level security;
alter table public.appointments enable row level security;
alter table public.medicine_orders enable row level security;
alter table public.patient_reviews enable row level security;
alter table public.patient_logins enable row level security;

-- Public catalog & CMS reads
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
drop policy if exists "Public read medicine_tablets" on public.medicine_tablets;
create policy "Public read medicine_tablets" on public.medicine_tablets for select using (not hidden or public.is_clinic_admin());
drop policy if exists "Public read syrup_bottles" on public.syrup_bottles;
create policy "Public read syrup_bottles" on public.syrup_bottles for select using (not hidden or public.is_clinic_admin());
drop policy if exists "Public read injections" on public.injections;
create policy "Public read injections" on public.injections for select using (not hidden or public.is_clinic_admin());
drop policy if exists "Public read clinic_spaces" on public.clinic_spaces;
create policy "Public read clinic_spaces" on public.clinic_spaces for select using (not hidden or public.is_clinic_admin());
drop policy if exists "Public read clinic_videos" on public.clinic_videos;
create policy "Public read clinic_videos" on public.clinic_videos for select using (not hidden or public.is_clinic_admin());
drop policy if exists "Public read blog_articles" on public.blog_articles;
create policy "Public read blog_articles" on public.blog_articles for select using (not hidden or public.is_clinic_admin());
drop policy if exists "Public read patient_reviews" on public.patient_reviews;
create policy "Public read patient_reviews" on public.patient_reviews for select using (not hidden or public.is_clinic_admin());

-- Admin CMS management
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
drop policy if exists "Admin write medicine_tablets" on public.medicine_tablets;
create policy "Admin write medicine_tablets" on public.medicine_tablets for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());
drop policy if exists "Admin write syrup_bottles" on public.syrup_bottles;
create policy "Admin write syrup_bottles" on public.syrup_bottles for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());
drop policy if exists "Admin write injections" on public.injections;
create policy "Admin write injections" on public.injections for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());
drop policy if exists "Admin write clinic_spaces" on public.clinic_spaces;
create policy "Admin write clinic_spaces" on public.clinic_spaces for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());
drop policy if exists "Admin write clinic_videos" on public.clinic_videos;
create policy "Admin write clinic_videos" on public.clinic_videos for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());
drop policy if exists "Admin write blog_articles" on public.blog_articles;
create policy "Admin write blog_articles" on public.blog_articles for all using (public.is_clinic_admin()) with check (public.is_clinic_admin());

-- Website submissions (appointments, orders, reviews) & private read/admin manage
drop policy if exists "Public submit appointments" on public.appointments;
create policy "Public submit appointments" on public.appointments for insert with check (true);
drop policy if exists "View own or admin appointments" on public.appointments;
create policy "View own or admin appointments" on public.appointments for select using (auth.uid() = user_id or public.is_clinic_admin());
drop policy if exists "Admin manage appointments" on public.appointments;
create policy "Admin manage appointments" on public.appointments for update using (public.is_clinic_admin());
drop policy if exists "Admin delete appointments" on public.appointments;
create policy "Admin delete appointments" on public.appointments for delete using (public.is_clinic_admin());

drop policy if exists "Public submit medicine_orders" on public.medicine_orders;
create policy "Public submit medicine_orders" on public.medicine_orders for insert with check (true);
drop policy if exists "View own or admin medicine_orders" on public.medicine_orders;
create policy "View own or admin medicine_orders" on public.medicine_orders for select using (auth.uid() = user_id or public.is_clinic_admin());
drop policy if exists "Admin manage medicine_orders" on public.medicine_orders;
create policy "Admin manage medicine_orders" on public.medicine_orders for update using (public.is_clinic_admin());
drop policy if exists "Admin delete medicine_orders" on public.medicine_orders;
create policy "Admin delete medicine_orders" on public.medicine_orders for delete using (public.is_clinic_admin());

drop policy if exists "Public submit patient_reviews" on public.patient_reviews;
create policy "Public submit patient_reviews" on public.patient_reviews for insert with check (true);
drop policy if exists "Admin manage patient_reviews" on public.patient_reviews;
create policy "Admin manage patient_reviews" on public.patient_reviews for update using (public.is_clinic_admin());
drop policy if exists "Admin delete patient_reviews" on public.patient_reviews;
create policy "Admin delete patient_reviews" on public.patient_reviews for delete using (public.is_clinic_admin());

drop policy if exists "Own or admin read patient_logins" on public.patient_logins;
create policy "Own or admin read patient_logins" on public.patient_logins for select using (auth.uid() = user_id or public.is_clinic_admin());
drop policy if exists "Admin delete patient_logins" on public.patient_logins;
create policy "Admin delete patient_logins" on public.patient_logins for delete using (public.is_clinic_admin());

-- ============================================================================
-- 10. FULL WEBSITE DATA SEED (SHOWS IMMEDIATELY IN SUPABASE TABLE EDITOR)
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
  '/assets/aistudio/Distinguished_Man_in_Navy_Waistcoat_031aea52.png',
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

insert into public.medicine_tablets (
  id, name, category, form, strength, pack_size, price, usage, prescription, image
) values
('med-paracetamol','Paracetamol Relief','Pain & Fever','Tablet','500 mg','Strip of 10 tablets','PKR 45','Gentle relief for mild fever, headaches, body aches, and seasonal discomfort.','OTC','/src/assets/images/tablet_card_pain_fever_1798030604784.jpg'),
('med-cardio-bp','Amlodipine Cardio','Heart & BP','Tablet','5 mg','Pack of 30 tablets','PKR 320','Supports steady blood pressure control as prescribed during cardiology follow-ups.','Prescription','/src/assets/images/tablet_card_heart_stomach_1798030666493.jpg'),
('med-allergy-cetirizine','Cetirizine Care','Allergy','Tablet','10 mg','Strip of 10 tablets','PKR 95','Daily relief for sneezing, watery eyes, dust sensitivity, and skin itching.','OTC','/src/assets/images/tablet_card_allergy_1798030667185.jpg'),
('med-vitamin-d3','Vitamin D3 + Zinc','Vitamins','Softgel','2000 IU','Bottle of 30 softgels','PKR 680','Supports bone strength, energy levels, and everyday immune resilience.','OTC','/src/assets/images/tablet_card_capsules_vitamins_1798030605983.jpg'),
('med-omeprazole','Omeprazole Gastro','Stomach','Capsule','20 mg','Pack of 14 capsules','PKR 240','Reduces excess stomach acid, heartburn, and indigestion when guided by your doctor.','Prescription','/src/assets/images/tablet_card_omeprazole_1798030724945.jpg'),
('med-bcomplex','Multivitamin B-Complex','Vitamins','Capsule','Daily Formula','Pack of 30 capsules','PKR 520','Balanced B-vitamins and minerals helping ease fatigue and support nerve health.','OTC','/src/assets/images/tablet_card_bcomplex_1798030723027.jpg')
on conflict (id) do nothing;

insert into public.syrup_bottles (
  id, name, purpose, volume, age_group, flavor, price, dosage_note, bottle_tone, prescription, image
) values
('syrup-cough','Herbal Cough & Throat Syrup','Dry & Productive Cough','120 ml','Adults & Ages 6+','Honey Mint','PKR 340','Soothing botanical syrup for throat irritation and seasonal chest congestion.','pine','OTC','/src/assets/images/syrup_card_amber_pine_1798030606179.jpg'),
('syrup-pediatric-fever','Pediatric Fever & Pain Syrup','Child Fever Relief','60 ml','Infants & Children','Mild Berry','PKR 165','Easy-to-measure liquid paracetamol suspension calibrated for young children.','sage','OTC','/src/assets/images/syrup_card_sage_pediatric_1798030606616.jpg'),
('syrup-antacid','Soothing Antacid Liquid','Acidity & Heartburn','150 ml','Adults','Cooling Mint','PKR 260','Fast-acting liquid suspension coating the stomach against acidity after meals.','deep','OTC','/src/assets/images/syrup_card_antacid_mint_1798030666980.jpg'),
('syrup-multivitamin','Daily Multivitamin Syrup','Growth & Immunity','120 ml','Children & Teens','Orange Citrus','PKR 420','Essential vitamins A, C, D, and zinc supporting healthy appetite and vitality.','mint','OTC','/src/assets/images/syrup_card_multivitamin_1798030723711.jpg'),
('syrup-allergy','Allergy Relief Oral Syrup','Sneezing & Cold Allergy','60 ml','Ages 2+ & Adults','Gentle Pear','PKR 190','Non-drowsy liquid relief for seasonal runny nose and itchy eyes.','sage','Prescription','/src/assets/images/syrup_card_allergy_clean_1798030781305.jpg'),
('syrup-iron-tonic','Iron & Folate Blood Tonic','Energy & Hemoglobin','120 ml','Adults','Warm Spice','PKR 395','Gentle liquid iron supplement formulated to reduce fatigue and support iron stores.','pine','Prescription','/src/assets/images/syrup_card_iron_tonic_1798030666957.jpg')
on conflict (id) do nothing;

insert into public.injections (
  id, name, category, route, pack_size, storage, price, usage, prescription, image
) values
('inj-vitamin-b12','Vitamin B12 Complex Injection','Vitamin & Energy','IM Vial · 1000 mcg/mL','10 mL Single-Dose Vial','Store below 25°C','PKR 280','Supports nerve health, red blood cell production, and recovery from chronic B12 deficiency.','Clinic Administered','/src/assets/images/injection_card_vitamin_b12_1798030725182.jpg'),
('inj-sterile-pain','Sterile Pain & Fever Vial','Pain & Fever','IM / IV Vial · 10 mL','Pack of 2 × 10 mL Vials','Refrigerated 2–8°C','PKR 350','Rapid-acting clinical injectable prescribed for acute pain, migraine, or high fever episodes.','Prescription','/src/assets/images/injection_card_pain_relief_1798030781233.jpg'),
('inj-saline-iv','Normal Saline 0.9% IV Infusion','IV Infusion','IV Drip · 1000 mL','1 Bottle + Sterile Vial','Room temperature','PKR 240','Isotonic sterile sodium chloride infusion for hydration support and IV medication dilution.','Clinic Administered','/src/assets/images/injection_card_iv_saline_1798030667463.jpg'),
('inj-ampoules','Sterile Glass Ampoule Pack','Emergency','IM / IV Ampoule · 10 mL','Tray of 3 Glass Ampoules','Protect from light','PKR 410','Sealed single-use glass ampoules prepared for supervised emergency and outpatient clinic care.','Prescription','/src/assets/images/injection_card_ampoules_1798030667501.jpg'),
('inj-antibiotic','Sterile Antibiotic Powder Vial','Antibiotic','IM / IV Powder · 1 g','1 g Vial + 10 mL Water','Store dry below 25°C','PKR 520','Broad-spectrum sterile injectable powder reconstituted fresh with sterile water before use.','Prescription','/src/assets/images/injection_card_ceftriaxone_1798030724324.jpg'),
('inj-vaccine','Immunization & Vaccine Vial','Vaccine','IM Vaccine · 10 mL','Single-Dose Vial + Syringe','Cold chain 2–8°C','PKR 1,450','Cold-chain verified preventive vaccination administered calmly by our trained nursing team.','Clinic Administered','/src/assets/images/injection_card_vial_set_1798030606057.jpg')
on conflict (id) do nothing;

insert into public.clinic_spaces (
  id, title, zone, description, image, highlights
) values
('building','Clinic Building & Entrance','Exterior & Arrival','A serene limestone and glass medical plaza framed by olive trees and step-free accessible walkways, designed to feel welcoming from the very first moment.','/assets/aistudio/Cream_Two-Storey_House_with_Rooftop_Plants_47cf6c7f.png',array['Step-free wheelchair entrance','Dedicated patient parking','Shaded drop-off bay']),
('reception','Reception Desk','Ground Floor Arrival','Warm oak architecture and calm front-desk coordinators make check-in effortless, with paperless digital registration and transparent waiting times.','/src/assets/images/clinic_reception_lobby_1798022757882.jpg',array['Fast digital check-in','Bilingual care coordinators','Transparent fee guidance']),
('waiting-room','Calm Waiting Lounge','Patient Comfort','Natural daylight, soft sage armchairs, gentle acoustics, and filtered herbal tea replace the harsh fluorescent feel of conventional hospital corridors.','/src/assets/images/clinic_reception_lobby_1798022757882.jpg',array['Natural sunlit seating','Quiet family zone','Free Wi-Fi & refreshments']),
('equipment','Diagnostic & Cardiology Suite','Medical Equipment','Hospital-grade digital ECG, Doppler ultrasound, calibrated vitals monitors, and sterile single-use tools deliver fast, dependable results in one serene room.','/src/assets/images/clinic_medical_equipment_1798022758110.jpg',array['Digital 12-lead ECG system','Color Doppler ultrasound','Hospital-grade sterilization'])
on conflict (id) do nothing;

insert into public.clinic_videos (
  id, title, category, speaker, speaker_role, duration, duration_sec, description, thumbnail, source_type, slides
) values
('vid-clinic-tour','Inside Dr. Saleem Tabani Clinic — Complete Tour','Clinic Tour','Dr. Saleem Tabani','Chief Physician & Lead Cardiologist','01:20',80,'Step inside our sunlit reception lounge, private consultation suites, cardiology ECG room, and adjacent clinic pharmacy in Gulberg III, Lahore.','/src/assets/images/clinic_reception_lobby_1798022757882.jpg','reel','[{"image":"/assets/aistudio/Cream_Two-Storey_House_with_Rooftop_Plants_47cf6c7f.png","chapter":"Welcome & Entrance","caption":"Accessible, calm arrival framed by natural light and dedicated patient parking."},{"image":"/src/assets/images/clinic_reception_lobby_1798022757882.jpg","chapter":"Reception & Lounge","caption":"Soft seating, paperless digital check-in, and unhurried bilingual care coordinators."},{"image":"/src/assets/images/clinic_medical_equipment_1798022758110.jpg","chapter":"Diagnostics & ECG Suite","caption":"Hospital-grade 12-lead digital ECG, Doppler ultrasound, and same-day blood lab."},{"image":"/src/assets/images/video_thumb_pharmacy_guide_1798095406766.jpg","chapter":"Adjacent Clinic Pharmacy","caption":"Verified tablets, sealed syrup bottles, and cold-chain injections steps from your room."}]'::jsonb),
('vid-heart-guide','Heart Checkup & ECG — What Happens During Your Visit','Heart Care','Dr. Saleem Tabani','Lead Cardiologist','01:00',60,'A reassuring walkthrough explaining blood pressure tracking, painless digital ECG readings, and simple daily habits that protect your heart.','/src/assets/images/video_thumb_heart_talk_1798095405839.jpg','reel','[{"image":"/src/assets/images/video_thumb_heart_talk_1798095405839.jpg","chapter":"Unhurried Consultation","caption":"We start by listening carefully to your family history, sleep, and daily symptoms."},{"image":"/src/assets/images/clinic_medical_equipment_1798022758110.jpg","chapter":"Digital 12-Lead ECG","caption":"A quick, completely painless five-minute test capturing clear heart rhythm tracings."},{"image":"/src/assets/images/hero_doctor_patient_1798022758605.jpg","chapter":"Clear Prevention Plan","caption":"You leave with plain-language advice, diet guidance, and a calm follow-up schedule."}]'::jsonb),
('vid-pharmacy-guide','Safe Use of Tablets, Syrup Bottles & Clinic Injections','Medicine Tips','Fahad Riaz','Licensed Clinical Pharmacist','01:00',60,'Learn how to measure children’s syrup doses accurately, store tablets away from heat, and ensure injections stay properly cold-chain protected.','/src/assets/images/video_thumb_pharmacy_guide_1798095406766.jpg','reel','[{"image":"/src/assets/images/pharmacy_tablets_packs_1798030125195.jpg","chapter":"Tablets & Capsules","caption":"Always keep blister packs sealed in a cool, dry place and follow exact meal timing."},{"image":"/src/assets/images/pharmacy_syrup_bottles_1798030124890.jpg","chapter":"Measuring Syrup Bottles","caption":"Use the calibrated measuring cap or dropper instead of household kitchen spoons."},{"image":"/src/assets/images/pharmacy_injections_banner_1798030605793.jpg","chapter":"Cold-Chain Injections","caption":"Injections and vaccines are stored at 2–8°C and given only by qualified clinic staff."}]'::jsonb),
('vid-child-care','Gentle Child Healthcare & Seasonal Immunity Tips','Child Care','Dr. Omar Siddiqui','Senior Consultant Pediatrician','01:00',60,'Practical reassurance for parents on keeping young children comfortable during seasonal fevers, tracking growth milestones, and timely vaccines.','/src/assets/images/service_consultation_care_1798022758899.jpg','reel','[{"image":"/src/assets/images/service_consultation_care_1798022758899.jpg","chapter":"Calm Child Visits","caption":"Friendly examination rooms help toddlers and newborns feel relaxed from minute one."},{"image":"/src/assets/images/syrup_card_sage_pediatric_1798030606616.jpg","chapter":"Accurate Pediatric Dosing","caption":"Fever syrups are always calibrated by body weight rather than age guesswork."},{"image":"/src/assets/images/clinic_reception_lobby_1798022757882.jpg","chapter":"Follow-Up Peace of Mind","caption":"Parents receive clear warning-sign checklists and direct WhatsApp clinic guidance."}]'::jsonb)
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
