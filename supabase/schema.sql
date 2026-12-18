-- Glamour Elites — Supabase schema.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste this file → Run.
-- Safe to run again: every statement checks whether its object already exists.

-- ───────────────────────── Admins ─────────────────────────
-- Only users listed here can manage photos and bookings. Signing up alone grants nothing.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- security definer: reads admins without the caller needing access to that table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select using (user_id = auth.uid());

-- ───────────────────────── Site images ─────────────────────────
-- One row per uploaded photo. `section` is a key from src/lib/siteSections.ts,
-- e.g. 'hero', 'portfolio', 'service:makeup', 'product:aff-1'.
create table if not exists public.site_images (
  id uuid primary key default gen_random_uuid(),
  section text not null,
  path text not null,              -- object path inside the site-media bucket
  url text not null,               -- public URL served to visitors
  title_en text not null default '',
  title_tr text not null default '',
  description_en text not null default '',
  description_tr text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists site_images_section_idx on public.site_images (section, sort_order);
alter table public.site_images enable row level security;

drop policy if exists "anyone can view site images" on public.site_images;
create policy "anyone can view site images" on public.site_images
  for select using (true);

drop policy if exists "admins manage site images" on public.site_images;
create policy "admins manage site images" on public.site_images
  for all using (public.is_admin()) with check (public.is_admin());

-- ───────────────────────── Bookings ─────────────────────────
create table if not exists public.bookings (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text not null check (char_length(phone) between 5 and 40),
  service text not null check (char_length(service) <= 80),
  service_label text not null default '' check (char_length(service_label) <= 120),
  date date not null,
  time text not null check (char_length(time) <= 10),
  notes text not null default '' check (char_length(notes) <= 2000),
  lang text not null default 'en' check (lang in ('en', 'tr')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  admin_note text not null default '' check (char_length(admin_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bookings_created_idx on public.bookings (created_at desc);
alter table public.bookings enable row level security;

-- Visitors may only create new pending requests; they can never read or change bookings.
drop policy if exists "visitors create pending bookings" on public.bookings;
create policy "visitors create pending bookings" on public.bookings
  for insert to anon, authenticated
  with check (status = 'pending' and admin_note = '');

drop policy if exists "admins read bookings" on public.bookings;
create policy "admins read bookings" on public.bookings
  for select using (public.is_admin());

drop policy if exists "admins update bookings" on public.bookings;
create policy "admins update bookings" on public.bookings
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete bookings" on public.bookings;
create policy "admins delete bookings" on public.bookings
  for delete using (public.is_admin());

-- Live updates in the admin dashboard when a new booking arrives.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bookings'
  ) then
    alter publication supabase_realtime add table public.bookings;
  end if;
end $$;

-- ───────────────────────── Storage ─────────────────────────
-- Public bucket: anyone can view photos, only admins can upload, replace or delete. 10 MB per file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

drop policy if exists "admins upload site media" on storage.objects;
create policy "admins upload site media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "admins update site media" on storage.objects;
create policy "admins update site media" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "admins delete site media" on storage.objects;
create policy "admins delete site media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

-- (Availability, reviews and reminders: see the sections below.)

-- ───────────────────────── Make yourself admin ─────────────────────────
-- 1. Supabase dashboard → Authentication → Users → Add user (email + password).
-- 2. Run this with that email:
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'owner@example.com'
--    on conflict do nothing;

-- ═════════════════════════ Availability ═════════════════════════

-- Older installs: columns added after the first version of this file.
alter table public.bookings add column if not exists duration_min integer not null default 60
  check (duration_min between 15 and 720);
alter table public.bookings add column if not exists reminder_sent_at timestamptz;

-- Studio settings readable by everyone (nothing secret goes here). capacity = bookings allowed at the same time.
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
insert into public.settings (key, value) values ('capacity', '1') on conflict (key) do nothing;
-- Unconfirmed requests stop holding their time after this many hours, so abandoned or fake requests
-- can't block the calendar. The admin sees them marked as expired.
insert into public.settings (key, value) values ('pending_hold_hours', '24') on conflict (key) do nothing;

drop policy if exists "anyone can read settings" on public.settings;
create policy "anyone can read settings" on public.settings for select using (true);
drop policy if exists "admins manage settings" on public.settings;
create policy "admins manage settings" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Closed days or hours (holidays, training, breaks). No start/end time = closed all day.
create table if not exists public.closures (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time text check (start_time ~ '^\d{2}:\d{2}$'),
  end_time text check (end_time ~ '^\d{2}:\d{2}$'),
  reason text not null default '' check (char_length(reason) <= 200),
  created_at timestamptz not null default now(),
  check ((start_time is null) = (end_time is null))
);
create index if not exists closures_date_idx on public.closures (date);
alter table public.closures enable row level security;
-- The reason is internal, so visitors see closures only through availability() below.
drop policy if exists "admins manage closures" on public.closures;
create policy "admins manage closures" on public.closures
  for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.hhmm_to_min(t text)
returns integer language sql immutable as $$
  select split_part(t, ':', 1)::int * 60 + split_part(t, ':', 2)::int;
$$;

create or replace function public.booking_capacity()
returns integer language sql stable security definer set search_path = public as $$
  select coalesce((select greatest((value #>> '{}')::int, 1) from public.settings where key = 'capacity'), 1);
$$;

-- Whether a booking still holds its time: confirmed ones always, pending ones only while fresh.
create or replace function public.holds_slot(status text, created_at timestamptz)
returns boolean language sql stable security definer set search_path = public as $$
  select status = 'confirmed' or (
    status = 'pending' and created_at > now() - make_interval(hours => coalesce(
      (select greatest((value #>> '{}')::int, 1) from public.settings where key = 'pending_hold_hours'), 24)));
$$;

-- What the booking form needs to hide full or closed times, without any customer details.
create or replace function public.availability(from_date date, to_date date)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'capacity', public.booking_capacity(),
    'bookings', coalesce((
      select jsonb_agg(jsonb_build_object('date', b.date, 'start', public.hhmm_to_min(b.time),
                                          'end', public.hhmm_to_min(b.time) + b.duration_min))
      from public.bookings b
      where b.date between from_date and least(to_date, from_date + 62) and public.holds_slot(b.status, b.created_at)
    ), '[]'::jsonb),
    'closures', coalesce((
      select jsonb_agg(jsonb_build_object('date', c.date,
                                          'start', coalesce(public.hhmm_to_min(c.start_time), 0),
                                          'end', coalesce(public.hhmm_to_min(c.end_time), 1440)))
      from public.closures c
      where c.date between from_date and least(to_date, from_date + 62)
    ), '[]'::jsonb)
  );
$$;
grant execute on function public.availability(date, date) to anon, authenticated;

-- Refuses a new booking when the time is closed or already has `capacity` overlapping bookings.
-- The lock makes two people booking the last place at the same moment queue up instead of both getting in.
create or replace function public.check_booking_slot()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  s integer := public.hhmm_to_min(new.time);
  e integer := public.hhmm_to_min(new.time) + new.duration_min;
  taken integer;
  digits text := regexp_replace(new.phone, '\D', '', 'g');
begin
  -- Flood protection: one person can have at most 3 open requests, and the whole site accepts
  -- at most 30 new requests an hour. (A captcha is the next step if this is ever not enough.)
  perform pg_advisory_xact_lock(hashtext('booking-rate'));
  if (select count(*) from public.bookings b
      where public.holds_slot(b.status, b.created_at) and b.status = 'pending'
        and (regexp_replace(b.phone, '\D', '', 'g') = digits or lower(b.email) = lower(new.email))) >= 3
     or (select count(*) from public.bookings b where b.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'too_many_requests' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('booking:' || new.date::text));

  if exists (
    select 1 from public.closures c
    where c.date = new.date
      and coalesce(public.hhmm_to_min(c.start_time), 0) < e
      and coalesce(public.hhmm_to_min(c.end_time), 1440) > s
  ) then
    raise exception 'slot_unavailable' using errcode = 'P0001';
  end if;

  select count(*) into taken from public.bookings b
  where b.date = new.date and public.holds_slot(b.status, b.created_at)
    and public.hhmm_to_min(b.time) < e
    and public.hhmm_to_min(b.time) + b.duration_min > s;

  if taken >= public.booking_capacity() then
    raise exception 'slot_full' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_check_slot on public.bookings;
create trigger bookings_check_slot before insert on public.bookings
  for each row execute function public.check_booking_slot();

-- ═════════════════════════ Reviews ═════════════════════════
-- Visitors can submit a review; it stays hidden until an admin approves it.
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  text text not null check (char_length(text) between 10 and 600),
  service text not null default '' check (char_length(service) <= 80),
  rating integer not null default 5 check (rating between 1 and 5),
  lang text not null default 'en' check (lang in ('en', 'tr')),
  visible boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;

drop policy if exists "anyone can read approved reviews" on public.testimonials;
create policy "anyone can read approved reviews" on public.testimonials
  for select using (visible or public.is_admin());
drop policy if exists "visitors submit reviews" on public.testimonials;
create policy "visitors submit reviews" on public.testimonials
  for insert to anon, authenticated with check (visible = false and sort_order = 0);
drop policy if exists "admins manage reviews" on public.testimonials;
create policy "admins manage reviews" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

-- ═════════════════════════ Reminder emails ═════════════════════════
-- Every day at 18:00 Istanbul time, confirmed customers with an appointment tomorrow get a reminder
-- through the same EmailJS customer template the site uses. Needs four secrets (see ADMIN_SETUP.md):
--   select vault.create_secret('service_xxx',  'emailjs_service_id');
--   select vault.create_secret('template_xxx', 'emailjs_customer_template');
--   select vault.create_secret('public key',   'emailjs_public_key');
--   select vault.create_secret('private key',  'emailjs_private_key');
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create or replace function public.send_due_reminders()
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  cfg record;
  r record;
  sent integer := 0;
  tomorrow date := (now() at time zone 'Europe/Istanbul')::date + 1;
  first_name text;
  ref text;
  subject text;
  body text;
begin
  -- The scheduler runs without a signed-in user; anyone else must be an admin.
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select
    max(decrypted_secret) filter (where name = 'emailjs_service_id') as service_id,
    max(decrypted_secret) filter (where name = 'emailjs_customer_template') as template_id,
    max(decrypted_secret) filter (where name = 'emailjs_public_key') as public_key,
    max(decrypted_secret) filter (where name = 'emailjs_private_key') as private_key
  into cfg
  from vault.decrypted_secrets;

  if cfg.service_id is null or cfg.template_id is null or cfg.public_key is null or cfg.private_key is null then
    raise exception 'reminders_not_configured' using errcode = 'P0001';
  end if;

  for r in
    select * from public.bookings
    where status = 'confirmed' and date = tomorrow and reminder_sent_at is null
  loop
    first_name := coalesce(nullif(split_part(r.name, ' ', 1), ''), r.name);
    ref := upper(left(replace(r.id::text, '-', ''), 6));
    if r.lang = 'tr' then
      subject := format('Hatırlatma: yarın saat %s randevunuz var', r.time);
      body := format(E'Merhaba %s,\n\nYarınki Glamour Elites randevunuzu hatırlatmak isteriz:\n\nHizmet: %s\nTarih: %s\nSaat: %s\nRandevu no: %s\n\nDeğiştirmek veya iptal etmek isterseniz bu e-postayı yanıtlayın ya da WhatsApp’tan yazın.\n\nGörüşmek üzere!\nGlamour Elites',
        first_name, r.service_label, to_char(r.date, 'DD.MM.YYYY'), r.time, ref);
    else
      subject := format('Reminder: your appointment tomorrow at %s', r.time);
      body := format(E'Hi %s,\n\nA friendly reminder of your Glamour Elites appointment tomorrow:\n\nService: %s\nDate: %s\nTime: %s\nReference: %s\n\nNeed to change or cancel? Reply to this email or message us on WhatsApp.\n\nSee you soon!\nGlamour Elites',
        first_name, r.service_label, to_char(r.date, 'DD.MM.YYYY'), r.time, ref);
    end if;

    perform net.http_post(
      url := 'https://api.emailjs.com/api/v1.0/email/send',
      body := jsonb_build_object(
        'service_id', cfg.service_id,
        'template_id', cfg.template_id,
        'user_id', cfg.public_key,
        'accessToken', cfg.private_key,
        'template_params', jsonb_build_object('to_email', r.email, 'to_name', r.name, 'subject', subject, 'message', body)
      ),
      headers := '{"Content-Type": "application/json"}'::jsonb
    );
    update public.bookings set reminder_sent_at = now() where id = r.id;
    sent := sent + 1;
  end loop;
  return sent;
end;
$$;
revoke execute on function public.send_due_reminders() from public, anon;
grant execute on function public.send_due_reminders() to authenticated;

-- 15:00 UTC = 18:00 in Istanbul. Re-running this file updates the existing schedule.
select cron.schedule('glamour-reminders', '0 15 * * *', 'select public.send_due_reminders()');
