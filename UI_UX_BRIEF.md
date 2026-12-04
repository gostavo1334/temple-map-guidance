# UI/UX Design Brief: Editorial Luxury Redesign — Siem Reap Temple Guide

**Inspiration Reference:** *Privé Journeys* editorial travel layout (full-bleed cinematic hero, transparent overlay navigation, glassmorphic bottom action bar, crisp white editorial sections, bold uppercase typography, rounded photography cards).  
**Hero Visual:** Ta Prohm strangler-fig tree roots over mossy sandstone ruins (uploaded Image 2).  
**Core User Flow:** User lands on a full-viewport (`100vh`) cinematic Siem Reap hero → uses the glassmorphic quick-jump bar or scrolls down smoothly into the **Interactive Map & Main Explorer**.

---

## 1. Visual Design System

### Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Canvas White** | `#FFFFFF` | Main editorial sections, high-contrast clean canvas |
| **Warm Stone** | `#FAF8F5` | Subtle secondary surfaces & card backgrounds |
| **Obsidian Ink** | `#111111` | Primary uppercase headings, active list highlight rows |
| **Muted Slate** | `#6B6B6B` | Body copy, inactive editorial rows, metadata |
| **Jungle Moss / Emerald** | `#047857` | *Things to Do* badges & pins (harmonizes with Ta Prohm moss) |
| **Angkor Gold / Amber** | `#B45309` | *Temple* badges, pins, and primary map route accents |
| **Glass Dark** | `rgba(15, 23, 20, 0.55)` + `backdrop-blur-md` | Floating hero quick-search / filter bar & ghost pill CTA |

### Typography
- **Display / Headlines:** Clean geometric uppercase sans-serif (`Plus Jakarta Sans` or `Inter` / `Manrope`), tight tracking (`-0.02em`), light-to-medium weight (`font-normal` / `font-medium`), large scale (`text-4xl sm:text-6xl lg:text-7xl`, `leading-[1.05]`).
- **Body Copy:** Crisp neutral sans-serif (`14px–16px`, `leading-relaxed`, `#525252`).
- **Buttons & Labels:** Pill-shaped (`rounded-full`), concise text, subtle `↗` (`ArrowUpRight`) micro-icons.

### Shape & Motion
- **Cards:** Generous corner radius (`rounded-3xl`, `24px`), edge-to-edge photography, subtle hover zoom (`scale-105 duration-500`).
- **Scroll Transition:** Smooth scroll (`scroll-behavior: smooth`) from the hero CTA / search bar directly to `#map-explorer`.

---

## 2. Page Architecture & Scroll Flow (`/`)

### Section 1: Full-Viewport Landing Hero (`min-h-screen`, `100vh`)
- **Background:** Full-bleed **Ta Prohm** hero image (`object-cover`) with a balanced dark gradient scrim (`from-black/50 via-black/25 to-black/75`) so white text and UI remain effortless to read.
- **Transparent Overlay Header (integrated at top of hero, transitions to frosted white sticky bar on scroll):**
  - Left: Minimal brand wordmark (`Siem Reap Guide`)
  - Center-Right: Clean text links (`Map`, `Temples`, `Things to Do`, Language switcher)
  - Far Right: High-contrast white pill button (`Sign In` or `Profile` / `Admin` if logged in as admin)
- **Hero Content Grid:**
  - **Left Column:** Large stacked uppercase headline:
    > **EXPLORE**  
    > **SIEM REAP**  
    > **LIKE NEVER**  
    > **BEFORE**
  - **Right Column (aligned lower-middle):**
    - Short editorial subtitle: *"Ancient Angkor temples, hidden jungle trails, local experiences, and interactive directions."*
    - Glassmorphic outline pill CTA: `Explore Map ↗` (smooth-scrolls to `#map-explorer`)
- **Bottom Floating Glassmorphic Quick-Action Bar:**
  - Mirrors the dark translucent 4-column bar in the reference:
    1. **Category** dropdown: `All Places` / `Temples` / `Things to Do`
    2. **Destination** dropdown: Select any Temple or Thing to Do (e.g., *Angkor Wat*, *Ta Prohm*, *Pub Street*)
    3. **Travel Mode** dropdown: `Tuk-Tuk / Car`, `Bicycle`, `Walking`
    4. **Primary White Pill Button:** `Explore` → scrolls smoothly to `#map-explorer`, focuses the selected place on the map, and pre-fills the filter/directions!
- **Scroll Indicator:** Subtle `Scroll to explore map ↓` cue at the bottom edge.

---

### Section 2: Main Interactive Map Explorer (`#map-explorer`)
- Immediately below the landing hero (what the user scrolls down to).
- Framed inside a clean editorial container with an uppercase section header:
  - Left: `INTERACTIVE MAP` + filter pills (`All`, `⛩ Temples`, `★ Things to Do`)
  - Right: `Directions` toggle button
- Rounded map frame (`rounded-3xl overflow-hidden shadow-xl`, `h-[78vh] min-h-[540px]`) containing our existing **Leaflet Map**, **Directions panel** (cached via Upstash Redis), and floating **Preview Card**.

---

### Section 3: Editorial "About Siem Reap" & Highlight Cards
- Mirrors the clean white **"ABOUT US"** section from the reference:
  - Left column: Large uppercase `ABOUT SIEM REAP` heading + concise paragraph on visiting Angkor Wat, Bayon, Ta Prohm, and local Siem Reap culture.
  - Right column: Two tall `rounded-3xl` editorial photo cards (one for **Angkor Temples** → `/temples`, one for **Things to Do** → `/things-to-do`) with bottom caption + circular black `↗` arrow button.

---

### Section 4: Interactive Editorial Directory ("DISCOVER")
- Mirrors the reference's **"SERVICES"** typographic hover list:
  - Full-width uppercase rows separated by thin `#E5E5E5` dividers:
    - `01 — ANGKOR TEMPLES`
    - `02 — THINGS TO DO IN SIEM REAP`
    - `03 — TUK-TUK, BIKE & WALKING ROUTES`
    - `04 — TRAVELER STORIES & PHOTOS`
  - Hovering or tapping a row highlights it with a solid obsidian bar (`bg-stone-950 text-white`) and reveals a small tilted preview photo card.

---

## 3. Consistency Across Other Pages
- **`/temples` & `/things-to-do`:** Upgrade cards to `rounded-3xl` editorial photo cards with `↗` corner badges and clean uppercase headers.
- **`/temples/[slug]` & `/things-to-do/[slug]`:** Full-bleed rounded hero banner, clean monochrome practical info strip, lightbox gallery, and traveler blog.
- **`/profile` & `/admin`:** Match the refined stone/obsidian/white palette and `rounded-2xl` / `rounded-full` pill buttons while keeping all existing functionality intact.

---

## 4. Responsive & UX Checklist
- [ ] **Mobile (`375px`):** Hero headline scales cleanly (`text-4xl`), glassmorphic bar stacks neatly into 2x2 or vertical fields, map stays easy to scroll past (avoid scroll-trap on mobile touch).
- [ ] **Asset Storage:** Copy the uploaded Ta Prohm hero image into `public/images/hero-ta-prohm.jpg` (served fast with Next.js static caching).
- [ ] **Zero Regression:** Preserve all existing Supabase Auth, RLS, Supabase Storage uploads, Upstash Redis caching, Directions, Profile/Comment History, and Admin Dashboard features.
