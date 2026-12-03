/**
 * Seed script for Supabase PostgreSQL + Supabase Storage (`temple-media` bucket).
 *
 * Usage:
 *   1. Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.
 *   2. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to `.env.local`.
 *   3. Run: `node --env-file=.env.local scripts/seed-supabase.mjs`
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const TEMPLES = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Angkor Wat",
    slug: "angkor-wat",
    short_description:
      "The largest religious monument in the world and the iconic symbol of Cambodia, famed for its five lotus-bud towers and sunrise reflections.",
    history:
      "Built in the early 12th century under King Suryavarman II as a Hindu temple dedicated to Vishnu, Angkor Wat gradually transformed into a Buddhist temple toward the end of the 12th century.",
    latitude: 13.412469,
    longitude: 103.866986,
    opening_hours: "05:00 – 17:30 daily (Bakan tower opens 07:30)",
    ticket_info: "Angkor Pass required ($37 / 1-day, $62 / 3-day, $72 / 7-day)",
    tips: "Arrive by 05:15 for sunrise at the northern reflecting pond. Shoulders and knees must be covered for Bakan.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Ankor_Wat_temple.jpg/1280px-Ankor_Wat_temple.jpg",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Bayon",
    slug: "bayon",
    short_description:
      "At the heart of Angkor Thom, Bayon is famous for over 200 serene stone faces carved into its 54 gothic towers.",
    history:
      "Constructed in the late 12th to early 13th century as the state temple of King Jayavarman VII.",
    latitude: 13.44126,
    longitude: 103.85877,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Visit early morning (07:30–09:00) for warm side-lighting on the carved stone faces.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Bayon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_42.jpg/1280px-Bayon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_42.jpg",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Ta Prohm",
    slug: "ta-prohm",
    short_description:
      "The atmospheric jungle temple where giant silk-cotton and strangler fig tree roots weave through mossy sandstone ruins.",
    history:
      "Founded by King Jayavarman VII in 1186 as a Mahayana Buddhist monastery and university dedicated to his mother.",
    latitude: 13.43479,
    longitude: 103.88918,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Enter from the West Gate and exit East so your tuk-tuk can meet you on the opposite side.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Ta_Prohm_%28III%29.jpg/1280px-Ta_Prohm_%28III%29.jpg",
  },
];

async function mirrorImageToSupabaseStorage(sourceUrl, storagePath) {
  const res = await fetch(sourceUrl);
  if (!res.ok) return sourceUrl;
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error } = await supabase.storage
    .from("temple-media")
    .upload(storagePath, buffer, {
      contentType: "image/jpeg",
      upsert: true,
    });

  if (error) {
    console.warn(`Storage upload skipped for ${storagePath}: ${error.message}`);
    return sourceUrl;
  }

  const { data } = supabase.storage
    .from("temple-media")
    .getPublicUrl(storagePath);

  return data.publicUrl;
}

async function main() {
  console.log("Seeding temples and uploading cover images to Supabase Storage...");

  for (const temple of TEMPLES) {
    const publicCoverUrl = await mirrorImageToSupabaseStorage(
      temple.cover_image_url,
      `temples/${temple.slug}/cover.jpg`
    );

    const { error } = await supabase
      .from("temples")
      .upsert({ ...temple, cover_image_url: publicCoverUrl }, { onConflict: "slug" });

    if (error) {
      console.error(`Failed to upsert ${temple.name}:`, error.message);
    } else {
      console.log(`Seeded ${temple.name} -> ${publicCoverUrl}`);
    }
  }
}

main();
