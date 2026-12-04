import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PLACES_CACHE_TAG } from "@/lib/temples";
import { redisClearPlacesCache } from "@/lib/redis";

export async function POST() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Not configured" }, { status: 400 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Clear both Upstash Redis and Next.js Data Cache
  await redisClearPlacesCache();
  revalidateTag(PLACES_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/temples");
  revalidatePath("/things-to-do");

  return NextResponse.json({ revalidated: true });
}
