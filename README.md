# Siem Reap Temple Guide

An interactive web guide for exploring the temples of Siem Reap and the Angkor Archaeological Park. Built with **Next.js (App Router)**, **Tailwind CSS**, **Leaflet + OpenStreetMap**, **OSRM / OpenRouteService**, and **Supabase** (PostgreSQL, Auth, and **Supabase Storage**).

---

## Features

- **Interactive Temple Map (`/`)**
  - Displays Siem Reap & Angkor temples as clickable pins on OpenStreetMap.
  - Tap any pin to view a mobile-friendly preview card with cover photo, opening hours, and quick links.
- **Turn-by-Turn Directions & Routing (`/api/directions`)**
  - Pick **From** (including a **My Location** GPS button) and **To** temples.
  - Supports **Tuk-Tuk / Car**, **Bicycle**, and **Walking** routes with distance, estimated duration, and polyline drawn on the map.
  - Uses **OpenRouteService** when `OPENROUTESERVICE_API_KEY` is provided, or falls back automatically to free **OSRM**.
- **Temple Directory & Detail Pages (`/temples`, `/temples/[slug]`)**
  - Practical visitor info: opening hours, Angkor Pass ticket details, GPS coordinates, history, and tips.
  - Responsive photo gallery with a full-screen lightbox modal.
- **Traveler Blog, Photos & Moderation**
  - Sign in with **Email** or **Google** via Supabase Auth.
  - Write temple posts, upload up to 4 traveler photos per post (validated & compressed client-side before upload to **Supabase Storage**), like posts, comment, delete your own posts (with automatic storage cleanup), and report inappropriate content.
- **Multi-Language UI**
  - Built-in language switcher supporting English (`en`), Khmer (`km`), French (`fr`), Chinese (`zh`), and Korean (`ko`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, TypeScript) |
| **Styling** | Tailwind CSS v4 + `lucide-react` |
| **Map** | Leaflet + OpenStreetMap |
| **Directions** | OpenRouteService / OSRM |
| **Backend & Auth** | Supabase (PostgreSQL + RLS + Auth) |
| **Image Storage** | Supabase Storage (`temple-media` & `traveler-photos` buckets) |
| **Hosting** | Vercel |

---

## Project Structure

```text
├── scripts/
│   └── seed-supabase.mjs            # Seeds temples & mirrors cover images to Supabase Storage
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql   # Tables, RLS policies, and Storage buckets/policies
├── src/
│   ├── app/
│   │   ├── api/directions/route.ts  # Directions API (ORS / OSRM / fallback)
│   │   ├── auth/callback/route.ts   # Supabase OAuth callback
│   │   ├── temples/
│   │   │   ├── page.tsx             # All temples directory
│   │   │   └── [slug]/page.tsx      # Temple detail page + gallery + blog
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                 # Interactive map explorer
│   ├── components/
│   │   ├── AuthModal.tsx            # Email + Google login modal
│   │   ├── LanguageProvider.tsx     # i18n context provider
│   │   ├── MapExplorer.tsx          # Map UI, preview card & directions panel
│   │   ├── Navbar.tsx               # Navigation, language switcher & auth state
│   │   ├── PhotoGallery.tsx         # Gallery grid + lightbox modal
│   │   ├── TempleBlog.tsx           # Blog posts, Supabase Storage uploads, likes & comments
│   │   └── TempleMap.tsx            # Leaflet map component
│   ├── data/
│   │   └── temples-seed.ts          # 12 curated Siem Reap temples (local fallback)
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts            # Browser Supabase client
│   │   │   └── server.ts            # Server Supabase client (SSR cookies)
│   │   ├── i18n.ts                  # Dictionaries (EN, KM, FR, ZH, KO)
│   │   ├── storage.ts               # Supabase Storage validation, compression & upload/delete
│   │   └── temples.ts               # Temple data loader (Supabase + fallback)
│   └── types/
│       └── database.ts              # Shared TypeScript interfaces
├── DEV_TASKS.md                     # Phased development checklist
├── .env.example                     # Environment variable template
└── next.config.ts                   # Next.js config (Supabase Storage remotePatterns)
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run in Local Preview Mode (No Keys Required)

The app includes 12 pre-seeded Siem Reap temples so you can explore the map, directions, and temple pages immediately:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Connecting Supabase (Database, Auth & Image Storage)

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional: only needed to run scripts/seed-supabase.mjs locally
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional: OpenRouteService API key (uses free OSRM if omitted)
OPENROUTESERVICE_API_KEY=
```

### 2. Run the SQL Migration

Open the **Supabase SQL Editor** in your dashboard and execute `supabase/migrations/001_initial_schema.sql`. This creates:
- Tables: `temples`, `temple_images`, `posts`, `comments`, `likes`, `reports`
- Row Level Security (RLS) policies on all tables
- Two **Supabase Storage** buckets with RLS policies:
  - `temple-media` — public read for official temple cover & gallery photos (`5 MB` max, JPEG/PNG/WebP)
  - `traveler-photos` — public read, authenticated users can upload/delete inside their own `{user_id}/{post_id}/` folder (`5 MB` max, JPEG/PNG/WebP)

### 3. Seed Temples & Storage (Optional)

With `SUPABASE_SERVICE_ROLE_KEY` set in `.env.local`, run:

```bash
node --env-file=.env.local scripts/seed-supabase.mjs
```

### 4. Configure Auth Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**, add:
- Local: `http://localhost:3000/auth/callback`
- Production: `https://your-domain.vercel.app/auth/callback`

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local development server |
| `npm run build` | Build production bundle and check types |
| `npm run start` | Run production server locally |
| `npm run lint` | Run Next.js ESLint checks |

---

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and (optionally) `OPENROUTESERVICE_API_KEY` in Vercel Project Environment Variables.
4. Deploy and add your production `/auth/callback` URL in Supabase Auth settings.
