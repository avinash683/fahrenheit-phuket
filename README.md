# Fahrenheit Phuket — website + admin

Website and back office for **Fahrenheit — Phuket Retreat Center** (sauna · steam · ice bath · hot & cold onsen · healthy food, Chalong).
Design follows the Fahrenheit brand identity: cream `#f7f1e1`, gold `#c09136`, brown `#66371b`, olive `#393916`; Playfair Display Italic, Montserrat, Noto Sans Thai; logo vectors in `public/brand/` and `src/components/Logo.tsx`.
Everything on the site — prices, promotions, texts, photos, section order, contact details,
booking rules — is edited by the team at **`/admin`** with one login. No code changes needed.

**Stack:** Next.js 16 (App Router) · Payload CMS 3 (admin + API, same app) · PostgreSQL · Tailwind CSS 4 · TypeScript

---

## What's inside

| Area | Where it's edited (`/admin`) |
| --- | --- |
| Hero headline, text, buttons, photo/video | Content → **Home page** → Hero |
| **Section order, show/hide, titles & texts, menu labels** | Content → **Home page** → Sections & order (drag to reorder) |
| Thermal journey steps | Home page → Thermal journey steps |
| Floor map (drawn) or uploaded floor plan | Home page → Floor map |
| Facilities (sauna, ice baths, pools…) | Content → **Facilities** |
| Day passes, memberships, spa packages + prices | Prices → **Pricing & memberships** |
| Spa & massage menu (durations + prices) | Prices → **Spa & massage menu** |
| Food: lunch/dinner sets, drinks, diet options (vegan, keto, protein…) | Content → **Food & drinks** |
| Promotion banner (with start/end dates) | Prices → **Promotions** |
| Photo & video gallery (files or YouTube) | Content → **Photo & video gallery** |
| Phone, WhatsApp, LINE, Instagram, address, Google Maps, opening hours, policies, SEO | Settings → **Contact, hours & booking** |
| Booking rules: first/last arrival, slot length, guests per slot, closed dates | Settings → Contact, hours & booking → Online booking |
| **Reservations** (confirm / cancel / arrived / no-show) | Reservations |
| Team logins & roles | Settings → **Team** |

- **Languages:** English, ไทย, Русский, 中文. Switch *Locale* (top right of the admin) to type each translation. Empty translations fall back to English.
- **Online reservations:** guests pick a pass/treatment, date, time slot (live availability, capacity per slot, Phuket time) and leave WhatsApp/phone. The booking lands in *Reservations* as **Pending** with a reference like `FH-7K3QX9`; the guest can send that reference to your WhatsApp in one tap. Optional email alert to staff (see `.env`).
- **Roles:** *Admin* (everything), *Editor* (prices, promos, content), *Reception* (reservations only).
- Changes go live as soon as you press **Save**.

> Seeded content comes from fahrenheit-phuket.com and the Fahrenheit brand identity (Dec 2026): **Day Pass Full Board 1,750 THB** and **Half Board 1,200 THB** with their inclusions, lunch/dinner sets, and four brand photos.
> The **spa menu items are placeholders** (no prices) — replace them or hide the Spa section. A **Monthly Membership** is saved but hidden until it has a price. Facility temperatures are empty; add them if you want them shown.

---

## Run it locally

**Easiest (Windows, only Docker Desktop needed):** double-click `start-local.bat`. It starts Docker, the database and the site, loads the starter content and opens http://localhost:3000 (admin: `admin@example.com` / `Fahrenheit-Local-1` unless you set `SEED_ADMIN_*`). Same thing on any OS: `docker compose --profile dev up -d`.

**With Node on your machine:**

Requirements: **Node 22+**, **pnpm** (`corepack enable`), **Docker** (for Postgres) — or any Postgres 14+.

```bash
cp .env.example .env              # then set PAYLOAD_SECRET (openssl rand -hex 32)
docker compose up -d db           # starts Postgres on :5432
pnpm install
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='choose-one' pnpm seed   # content + first admin
pnpm dev                          # http://localhost:3000   ·   admin: http://localhost:3000/admin
```

Choose the first admin's login with `SEED_ADMIN_EMAIL=… SEED_ADMIN_PASSWORD=… pnpm seed`
(without them, open `/admin` and create the first user there).
`pnpm seed` only fills an empty database, so it is safe to run again.

## Deploy

### Vercel (recommended)
1. **Import** the GitHub repo in Vercel → *Add New → Project*. Framework: Next.js (detected). Leave build settings as they are — Vercel runs the `vercel-build` script, which migrates the database, seeds it once and builds.
2. **Storage** tab of the project:
   - *Create Database → Neon (Postgres)* → connect to the project. This sets `DATABASE_URL`.
   - *Create → Blob* → connect to the project. This sets `BLOB_READ_WRITE_TOKEN` (photos & videos are stored there).
3. **Settings → Environment Variables:**
   - `PAYLOAD_SECRET` = a long random string (`openssl rand -hex 32`)
   - `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` = the first admin login
   - `NEXT_PUBLIC_SERVER_URL` = `https://your-domain` once you add a custom domain (optional before that)
   - optional: `BOOKING_NOTIFY_EMAIL` + `SMTP_*` for booking emails
4. **Deploy** (or *Redeploy* after adding the variables). Admin: `https://<your-site>/admin`.

The build checks these first and stops with plain instructions if one is missing (`PAYLOAD_SECRET`, a Neon/Postgres database, Blob).

Notes: connect the Blob store **before** the first deploy so the starter photos land in Blob. The seed only runs on an empty database, so later deploys never overwrite what the team edited (force it with `FORCE_SEED=1`).
Vercel's Hobby plan is for non-commercial use; a live business site needs Vercel Pro.

### Docker (one server)
```bash
cp .env.example .env    # set PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL=https://your-domain
docker compose --profile full up -d --build   # Postgres + website on :3000 (put Nginx/Caddy in front for HTTPS)
```
Migrations run automatically on start. Seed once with `pnpm seed` pointed at the server's `DATABASE_URL`, or create the first user at `/admin`.

**Any Node host:** set the env vars from `.env.example`, `pnpm build`, `pnpm start`.

### Changing the data model
Edit a collection/global → `pnpm generate:types` → `pnpm payload migrate:create <name>` → commit the new file in `src/migrations`.

---

## Project map

```
src/
  app/(frontend)/[locale]/   public website (/en /th /ru /zh), proxy.ts picks the language
  app/(payload)/             admin + REST/GraphQL API (generated by Payload — don't edit)
  collections/               Bookings, Passes, Treatments, Promotions, Facilities, Gallery, Media, Users
  globals/                   HomePage (sections, hero, journey, floor map), SiteSettings (contact, hours, booking rules)
  endpoints/bookings.ts      POST /api/bookings/reserve · GET /api/bookings/availability?date=YYYY-MM-DD
  lib/                       availability (slots/capacity), Phuket time, data loading, rate limit
  components/                website sections
  admin/                     admin dashboard panel, section row labels
  i18n.ts                    fixed interface words in 4 languages (buttons, form labels)
  seed/index.ts              starting content
```

### Booking API
- `GET /api/bookings/availability?date=2026-12-20` → slots with remaining capacity.
- `POST /api/bookings/reserve` → `{ date, time, guests, item?, name, phone, email?, hotel?, notes?, acceptedPolicies: true, locale }`.
  Validated (zod), rate-limited per IP, honeypot-protected, double-checks capacity after insert. The public can never read bookings.
