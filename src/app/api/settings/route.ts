import { NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { salonInfo } from "@/lib/salon-data";

// Development fallback when Supabase isn't configured: keep settings in-memory
// so admin can edit and see changes locally without a Supabase project.
let DEV_SETTINGS: any = { ...salonInfo };

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
  }

  const { data, error } = await supabaseAdmin.from("settings").select("*").limit(1).maybeSingle();
  if (error) {
    console.error("[Settings API] GET failed", error);
    return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
  }

  return NextResponse.json({ ok: true, settings: data ?? DEV_SETTINGS });
}

export async function PATCH(req: Request) {
  let patch: any = {};

  try {
    patch = await req.json();

    if (!isSupabaseConfigured()) {
      DEV_SETTINGS = { ...DEV_SETTINGS, ...patch };
      return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
    }

    const mergedSettings = { ...DEV_SETTINGS, ...patch };

    const { data: existing, error: selectError } = await supabaseAdmin
      .from("settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (selectError && selectError.code !== "PGRST116") {
      console.error("[Settings API] lookup failed", selectError);
      DEV_SETTINGS = mergedSettings;
      return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
    }

    if (existing?.id) {
      const { data, error } = await supabaseAdmin
        .from("settings")
        .update(patch)
        .eq("id", existing.id)
        .select()
        .maybeSingle();

      if (error) {
        console.error("[Settings API] update failed", error);
        DEV_SETTINGS = mergedSettings;
        return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
      }

      DEV_SETTINGS = { ...mergedSettings, ...(data || {}) };
      return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
    }

    const { data, error } = await supabaseAdmin.from("settings").insert(patch).select().maybeSingle();
    if (error) {
      console.error("[Settings API] insert failed", error);
      DEV_SETTINGS = mergedSettings;
      return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
    }

    DEV_SETTINGS = { ...mergedSettings, ...(data || {}) };
    return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
  } catch (e) {
    console.error("[Settings API] request failed", e);
    DEV_SETTINGS = { ...DEV_SETTINGS, ...patch };
    return NextResponse.json({ ok: true, settings: DEV_SETTINGS });
  }
}
