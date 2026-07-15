import { NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  const { data, error } = await supabaseAdmin.from("admin_notifications").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, notifications: data });
}

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  try {
    const body = await req.json();
    const payload = {
      type: body.type || "system",
      title: body.title || "",
      message: body.message || "",
      icon: body.icon || null,
      metadata: body.metadata || {},
    };
    const { data, error } = await supabaseAdmin.from("admin_notifications").insert(payload).select().single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, notification: data });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  try {
    const { id, isRead } = await req.json();
    const { data, error } = await supabaseAdmin.from("admin_notifications").update({ is_read: isRead }).eq("id", id).select().single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, notification: data });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  try {
    const { id } = await req.json();
    const { error } = await supabaseAdmin.from("admin_notifications").delete().eq("id", id);
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 400 });
  }
}
