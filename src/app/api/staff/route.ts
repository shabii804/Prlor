import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { staff as SEED } from "@/lib/salon-data";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "staff.json");

async function ensureFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, JSON.stringify(SEED, null, 2), "utf8");
  }
}

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      await ensureFile();
      const raw = await fs.readFile(FILE, "utf8");
      return NextResponse.json({ ok: true, staff: JSON.parse(raw) });
    }

    const { data, error } = await supabaseAdmin.from("staff").select("*");
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, staff: data });
  } catch (err: any) {
    console.error("[Staff API] GET error", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not load staff." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || !body.name) return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });

    if (!isSupabaseConfigured()) {
      await ensureFile();
      const raw = await fs.readFile(FILE, "utf8");
      const items = JSON.parse(raw);
      const id = `st-${Date.now()}`;
      const next = { ...body, id, order: items.length, visible: body.visible ?? true };
      items.push(next);
      await fs.writeFile(FILE, JSON.stringify(items, null, 2), "utf8");
      return NextResponse.json({ ok: true, staff: items });
    }

    const { data, error } = await supabaseAdmin.from("staff").insert(body).select("*");
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, staff: data });
  } catch (err: any) {
    console.error("[Staff API] POST error", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not add staff." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, patch } = body as { id?: string; patch?: any };
    if (!id || !patch) return NextResponse.json({ ok: false, error: "Missing id or patch" }, { status: 400 });

    if (!isSupabaseConfigured()) {
      await ensureFile();
      const raw = await fs.readFile(FILE, "utf8");
      const items = JSON.parse(raw);
      const idx = items.findIndex((s: any) => s.id === id);
      if (idx === -1) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
      items[idx] = { ...items[idx], ...patch };
      await fs.writeFile(FILE, JSON.stringify(items, null, 2), "utf8");
      return NextResponse.json({ ok: true, staff: items });
    }

    const { data, error } = await supabaseAdmin.from("staff").update(patch).eq("id", id).select("*");
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, staff: data });
  } catch (err: any) {
    console.error("[Staff API] PATCH error", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not update staff." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });

    if (!isSupabaseConfigured()) {
      await ensureFile();
      const raw = await fs.readFile(FILE, "utf8");
      const items = JSON.parse(raw);
      const next = items.filter((s: any) => s.id !== id);
      await fs.writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
      return NextResponse.json({ ok: true, staff: next });
    }

    const { data, error } = await supabaseAdmin.from("staff").delete().eq("id", id).select("*");
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, staff: data });
  } catch (err: any) {
    console.error("[Staff API] DELETE error", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not delete staff." }, { status: 500 });
  }
}
