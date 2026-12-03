# Dev Tasks: Siem Reap Temple Guide Website

**Stack:** Next.js (App Router) + Tailwind CSS | Leaflet + OpenStreetMap | OSRM / OpenRouteService | Supabase (PostgreSQL, Auth, **Supabase Storage**) | Vercel

---

## 1. Supabase Storage Specification (Images)

All images (official temple covers, gallery photos, and traveler blog uploads) are stored in **Supabase Storage**.

### Buckets
| Bucket | Access | Purpose | Path Convention |
| :--- | :--- | :--- | :--- |
| `temple-media` | Public Read, Admin Write/Delete | Official temple cover images & gallery photos | `temples/{temple_slug}/cover.{ext}`<br>`temples/{temple_slug}/gallery/{uuid}.{ext}` |
| `traveler-photos` | Public Read, Auth User Write (own folder), Owner/Admin Delete | Traveler photos attached to blog posts | `{user_id}/{post_id}/{uuid}.{ext}` |

### Storage Policies (RLS on `storage.objects`)
- **`temple-media`**:
  - `SELECT`: Public (`true`)
  - `INSERT` / `UPDATE` / `DELETE`: Authenticated admins only (e.g., `auth.jwt() ->> 'role' = 'admin'` or via service role / admin table check)
- **`traveler-photos`**:
  - `SELECT`: Public (`true`)
  - `INSERT`: Authenticated users where `(storage.foldername(name))[1] = auth.uid()::text`
  - `DELETE`: Owner (`(storage.foldername(name))[1] = auth.uid()::text`) or Admin

### Upload & Rendering Rules
- **Allowed MIME types:** `image/jpeg`, `image/png`, `image/webp`
- **Max file size:** `5 MB` per image (configured at bucket level + validated on client before upload)
- **Client-side prep:** Resize/compress large phone photos (e.g., max width `1920px`) before calling `supabase.storage.from(...).upload(...)`.
- **Next.js config:** Add `*.supabase.co` to `images.remotePatterns` in `next.config.ts` / `next.config.mjs`.

---

## 2. Database Schema (PostgreSQL / Supabase)

- `temples`: `id` (uuid PK), `name`, `slug` (unique), `short_description`, `history`, `latitude` (float8), `longitude` (float8), `opening_hours`, `ticket_info`, `tips`, `cover_image_url`, `created_at`
- `temple_images`: `id` (uuid PK), `temple_id` (FK -> `temples.id`), `image_url`, `caption`, `sort_order`, `created_at`
- `posts`: `id` (uuid PK), `temple_id` (FK -> `temples.id`), `user_id` (FK -> `auth.users.id`), `title`, `content`, `photo_urls` (text[]), `status` (`published` | `hidden`), `created_at`
- `comments`: `id` (uuid PK), `post_id` (FK -> `posts.id`), `user_id` (FK -> `auth.users.id`), `text`, `created_at`
- `likes`: `user_id` (FK -> `auth.users.id`), `post_id` (FK -> `posts.id`), composite PK `(user_id, post_id)`
- `reports`: `id` (uuid PK), `target_type` (`post` | `comment`), `target_id` (uuid), `reporter_id` (FK -> `auth.users.id`), `reason`, `created_at`

---

## 3. Dev Tasks by Phase

### Phase 1: Foundation (Week 1)

- **TASK-1.1: Initialize Next.js + Tailwind Project**
  - Scaffold Next.js (App Router, TypeScript, Tailwind CSS).
  - Configure ESLint, Prettier, and `next/image` `remotePatterns` for Supabase Storage.
  - **Acceptance Criteria:**
    - [ ] App runs locally (`npm run dev`) with Tailwind styles working.
    - [ ] `.env.example` documents `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and routing API key (if using OpenRouteService).

- **TASK-1.2: Set Up Supabase Database & RLS**
  - Create tables (`temples`, `temple_images`, `posts`, `comments`, `likes`, `reports`) via SQL migration.
  - Enable Row Level Security (RLS) on all tables: public read for published content, authenticated write for own records.
  - **Acceptance Criteria:**
    - [ ] Migration script runs cleanly in Supabase SQL Editor / CLI.
    - [ ] Unauthenticated users can read `temples`, `temple_images`, `posts`, `comments`.
    - [ ] Only owners can edit/delete their own `posts` and `comments`.

- **TASK-1.3: Configure Supabase Storage Buckets & Upload Helper**
  - Create `temple-media` and `traveler-photos` buckets with MIME/size limits and RLS policies.
  - Build reusable `lib/storage.ts` helper for uploading, generating public URLs, and deleting images.
  - **Acceptance Criteria:**
    - [ ] `temple-media` and `traveler-photos` buckets exist with RLS enforced.
    - [ ] Upload helper validates file type/size and returns the public Supabase Storage URL.

- **TASK-1.4: Seed 10–15 Siem Reap Temples**
  - Create seed script/SQL with 10–15 core temples (Angkor Wat, Bayon, Ta Prohm, Banteay Srei, Preah Khan, Ta Keo, Baphuon, Phnom Bakheng, Neak Pean, Pre Rup, Banteay Kdei, etc.) with verified GPS coordinates, opening hours, ticket info, and descriptions.
  - Upload properly licensed/owned cover & gallery photos to `temple-media` and link URLs in `temples` / `temple_images`.
  - **Acceptance Criteria:**
    - [ ] 10–15 temples populated in DB with accurate lat/lng.
    - [ ] All cover and gallery images load from Supabase Storage without broken links.

---

### Phase 2: Map & Temple Pages (Week 2)

- **TASK-2.1: Interactive Siem Reap Map Page (`/`)**
  - Integrate Leaflet + OpenStreetMap (client-side component with `dynamic(..., { ssr: false })`).
  - Render temple pins from `temples` table centered on Angkor / Siem Reap (`13.4125, 103.8670`).
  - Clicking a pin opens a preview card (cover thumbnail from Supabase Storage, name, short description, "View Temple" link).
  - **Acceptance Criteria:**
    - [ ] All seeded temples appear as clickable pins on the map.
    - [ ] Preview card renders cleanly on both mobile and desktop.

- **TASK-2.2: Temple Detail Page (`/temples/[slug]`)**
  - Display temple name, history, opening hours, ticket info, visitor tips, and mini-map location.
  - Build photo gallery grid + lightbox modal (tap/click to enlarge, swipe/arrow navigation).
  - **Acceptance Criteria:**
    - [ ] Dynamic route `/temples/[slug]` loads SSR/ISR data from Supabase.
    - [ ] Lightbox opens full-resolution images from Supabase Storage and closes cleanly on mobile.

---

### Phase 3: Directions (Week 3)

- **TASK-3.1: Routing Service Integration (OSRM / OpenRouteService)**
  - Create route-fetching utility/API route supporting travel modes: `walking`, `driving` (tuk-tuk/car), and `cycling` (bicycle).
  - Return polyline geometry, distance (km/m), and estimated duration (min).
  - **Acceptance Criteria:**
    - [ ] Given origin `(lat, lng)` and destination `(lat, lng)`, returns valid route geometry, distance, and time for all 3 modes.
    - [ ] Tested on routes inside Angkor Archaeological Park (e.g., Siem Reap town -> Angkor Wat -> Bayon).

- **TASK-3.2: Directions UI on Map**
  - Add "From" and "To" selectors (temples list + "My Location" button using browser `navigator.geolocation`).
  - Draw route polyline on Leaflet map and display distance/time summary bar.
  - **Acceptance Criteria:**
    - [ ] "My Location" populates origin with user GPS (with clear permission/error handling).
    - [ ] Switching between Walking, Tuk-Tuk/Car, and Bicycle updates the route, distance, and duration.

---

### Phase 4: Blog, Photos & Interaction (Week 4)

- **TASK-4.1: Supabase Auth (Email + Google Login)**
  - Implement sign-in / sign-up modal or `/login` page using Supabase Auth.
  - Handle session state in Next.js (SSR cookies via `@supabase/ssr`).
  - **Acceptance Criteria:**
    - [ ] Users can sign in with Email or Google and remain logged in across reloads.

- **TASK-4.2: Temple Blog Posts with Supabase Storage Photo Uploads**
  - Build "Write a Post" form on `/temples/[slug]` (title, content, multi-image uploader).
  - Upload selected traveler photos to `traveler-photos/{user_id}/{post_id}/{uuid}.{ext}` and save returned URLs in `posts.photo_urls`.
  - **Acceptance Criteria:**
    - [ ] Logged-in users can create posts with up to N photos stored in `traveler-photos`.
    - [ ] Deleting a post also removes its associated images from Supabase Storage.

- **TASK-4.3: Comments, Likes & Basic Moderation**
  - Implement like toggle (optimistic UI + `likes` table) and comment thread on each post.
  - Add "Delete" button for post/comment owners and "Report" button (`reports` table) for logged-in users.
  - **Acceptance Criteria:**
    - [ ] Unauthenticated users are prompted to log in before posting, commenting, liking, or reporting.
    - [ ] Admin can hide/delete reported posts or comments.

---

### Phase 5: Polish & Launch (Weeks 5–6)

- **TASK-5.1: Mobile-First UX & Performance Optimization**
  - Optimize touch targets for map pins, bottom-sheet preview card on mobile, and lazy-load gallery/post images.
  - Verify Lighthouse mobile score (Performance, Accessibility, SEO).
  - **Acceptance Criteria:**
    - [ ] Smooth map & gallery experience on 375px mobile viewport.
    - [ ] Proper meta tags / OpenGraph data per temple page.

- **TASK-5.2: Internationalization (i18n) Prep**
  - Set up i18n routing/dictionaries starting with English (`en`), structured for Khmer (`km`), Chinese (`zh`), Korean (`ko`), and French (`fr`).
  - **Acceptance Criteria:**
    - [ ] UI strings extracted into locale files; language switcher ready.

- **TASK-5.3: Production Deployment (Vercel)**
  - Connect GitHub repo to Vercel, configure production environment variables, and verify live Supabase Storage + Auth redirect URLs.
  - **Acceptance Criteria:**
    - [ ] Live production URL serves map, temple pages, directions, and Supabase Storage images without console/CORS errors.
