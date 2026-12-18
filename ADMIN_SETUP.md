# Admin area setup

The admin area lives at **/admin**. From there the studio can:

- **Bookings:** see every booking request as it arrives, then confirm or decline it. The customer gets an email automatically, and a one-tap button opens WhatsApp with a ready-written message to the customer in their own language (English or Turkish).
- **Calendar:** see the week's bookings at a glance, set how many bookings can run at the same time (for example 2 when two stylists work), and close whole days or certain hours (holidays, training). Full and closed times disappear from the booking form.
- **Reviews:** approve or hide reviews that customers send from the site, or add reviews yourself.
- **Stats:** requests this month, bookings waiting for you, upcoming confirmed appointments, requests per month and the most requested services.
- **Photos:** replace the photos in every section of the site (home main photo, about us, portfolio, each service, each shop product). Photos are resized and compressed on the phone before upload. Every photo has a **Share to WhatsApp** button, which opens the phone's share sheet with the photo attached, so it can be posted to a chat, a group or your Status.

Until anything is uploaded, each section keeps showing its built-in photos.

## What happens when a customer books

1. The booking is saved and appears in **/admin → Bookings** within a second or two. If someone else took the last place at that time a moment earlier, the customer is asked to pick another time instead.
2. WhatsApp opens on the customer's phone with the booking details filled in, ready to send to the studio.
3. The studio gets an email copy (the existing booking template).
4. The customer gets an automatic **"we received your request"** email with a booking reference.
5. The admin presses **Confirm** or **Decline** (optionally with a note). The customer gets a confirmation or a "sorry" email, and **Send on WhatsApp** opens a chat with the customer containing the same message.
6. At 18:00 Istanbul time on the day before the appointment, a confirmed customer gets a reminder email (once the reminder setup below is done).

A declined booking frees its time again. A confirmed booking holds its place; an unconfirmed (pending) one holds it for 24 hours, then stops blocking so abandoned or fake requests can't fill the calendar. You can change the 24 hours in **Calendar → Availability**. Each booking holds the longest version of its service (braiding 6 h, dreadlocks 5 h, makeup 2 h, wigs & barbering 1.5 h).

## One-time setup (about 15 minutes)

### 1. Create the Supabase project

1. Sign up at <https://supabase.com> and create a new project (the free plan is enough). Choose the **Frankfurt (eu-central-1)** region, the closest one to Istanbul.
2. Open **SQL Editor → New query**, paste the whole contents of [`supabase/schema.sql`](supabase/schema.sql) and press **Run**.
3. Open **Authentication → Sign In / Providers** and turn **off** "Allow new users to sign up". Only accounts you create yourself can then sign in.
4. Open **Authentication → Users → Add user → Create new user**, enter the studio's email and a strong password, and tick "Auto Confirm User".
5. Back in **SQL Editor**, make that user an admin (use the same email):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'owner@example.com'
   on conflict do nothing;
   ```

6. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.

### 2. Add the customer email template in EmailJS

In the EmailJS dashboard, go to **Email Templates → Create New Template**:

| Field | Value |
|---|---|
| To Email | `{{to_email}}` |
| Subject | `{{subject}}` |
| Content | `{{message}}` |
| Reply To | the studio's email |

Save it and copy its Template ID. This single template sends the receipt, the confirmation and the decline. The wording comes from the site, in the customer's language.

You can also add `{{reference}}` to the existing booking template that emails the studio.

> The EmailJS free plan allows 200 emails a month. Each booking uses 2 (studio copy + receipt), and each confirm or decline uses 1 more.

### 3. Fill in `.env`

Copy `.env.example` to `.env` (or set these in your hosting provider's environment settings) and fill in:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_EMAILJS_CUSTOMER_TEMPLATE=template_xxxxxxx
VITE_SITE_URL=https://your-domain.com

# Optional, shown only when set. Use real numbers you can back up.
VITE_FOUNDED_YEAR=2019
VITE_CLIENT_COUNT=500+
```

Then rebuild and redeploy the site. Open `https://your-domain.com/admin` and sign in.

> The anon key is designed to be public. What it can do is limited by the rules in `schema.sql`: visitors can create a booking and view photos, nothing more. Only accounts listed in `admins` can see bookings or change photos.

### 4. Turn on reminder emails (optional, 5 minutes)

Reminders are sent by Supabase itself every evening, so they work even when nobody has the admin open.

1. In EmailJS, open **Account → Security** and turn on **"Allow EmailJS API for non-browser applications"**. On the same page, copy the **Private Key**.
2. In Supabase, open **SQL Editor** and run the following, with your own values (the same service ID, customer template ID and public key as in `.env`):

   ```sql
   select vault.create_secret('service_xxxxxxx',  'emailjs_service_id');
   select vault.create_secret('template_xxxxxxx', 'emailjs_customer_template');
   select vault.create_secret('your_public_key',  'emailjs_public_key');
   select vault.create_secret('your_private_key', 'emailjs_private_key');
   ```

   These are stored encrypted in Supabase Vault, never in the website.
3. To test, confirm a booking for tomorrow, then go to **/admin → Calendar → Send tomorrow's reminders now**. Each booking gets only one reminder, even if you press the button again.

If you already ran `schema.sql` before reminders, availability and reviews existed, run the whole file again. It is safe to run more than once.

## Good to know

- **Hosting:** `/admin` is a client-side route, so the host must serve `index.html` for unknown paths, as already needed for `/book` and `/gallery`.
- **WhatsApp is one-tap, not automatic.** Sending messages with no tap at all needs Meta's paid WhatsApp Business Cloud API and business verification. Meta has no API for posting to Status or Channels at all.
- **Sharing a photo with the file attached** works on phones (Android and iPhone). On a desktop browser without a share sheet, the button opens WhatsApp with the caption and a link to the photo instead.
- **Live updates:** new bookings appear in the dashboard without refreshing, because `schema.sql` turns on Supabase Realtime for the bookings table.
- **Session lengths** come from `src/lib/bookingSlots.ts` (for example braiding blocks 3 hours). A booking blocks its time for that long when counting how many bookings overlap.
- **Appointments arranged only by phone or WhatsApp** aren't in the system, so they don't block times on the site. Close those hours in the Calendar so nobody else books them.
- **Reviews** from visitors stay hidden until you approve them. While none are approved, the site invites visitors to leave the first one; no sample reviews are shown.
- **Spam:** the database accepts at most 3 open requests per phone number or email, and at most 30 new requests an hour for the whole site; unconfirmed requests stop blocking after the hold time. If someone still floods the form, the next step is a captcha (for example Cloudflare Turnstile) checked by a small Supabase Edge Function.
- **Phone numbers:** customers must enter an international number (+44…, +49…) unless it is Turkish (05…), so "Send on WhatsApp" always reaches the right person.
- **Before launch:** the shop products are placeholders (real names, but links to marketplace home pages), so replace them with your real affiliate links or hide the Shop page.
