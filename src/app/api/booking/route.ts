import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

// Dev in-memory bookings store when Supabase isn't configured
let DEV_BOOKINGS: any[] = [];

export const runtime = "nodejs";

interface BookingRequest {
  serviceId: string;
  staffId?: string;
  staffName?: string;
  serviceName: string;
  servicePrice: number;
  date: string;
  time: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}

function normalizeDateValue(value: any): string {
  if (value == null || value === "") return "";

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }

  const dateString = typeof value === "string" ? value.trim() : String(value);
  if (!dateString) return "";

  try {
    const d = new Date(dateString);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString();
  } catch {
    return "";
  }
}

function normalizeBooking(row: any) {
  return {
    id: row.id,
    appointmentNumber: row.appointment_number,
    serviceId: row.service_id,
    serviceName: row.service_name,
    servicePrice: row.service_price,
    staffId: row.staff_id || undefined,
    staffName: row.staff_name || undefined,
    date: normalizeDateValue(row.booking_date ?? row.date ?? ""),
    time: row.booking_time,
    name: row.customer_name,
    phone: row.customer_phone,
    email: row.customer_email || undefined,
    notes: row.notes || undefined,
    status: row.status,
    createdAt: normalizeDateValue(row.created_at ?? row.createdAt ?? ""),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as BookingRequest;

    if (!body.serviceId || !body.date || !body.time || !body.name || !body.phone || !body.serviceName) {
      return NextResponse.json({ ok: false, error: "Missing required fields" }, { status: 400 });
    }

    const d = new Date(body.date);
    if (Number.isNaN(d.getTime())) {
      return NextResponse.json({ ok: false, error: "Invalid booking date" }, { status: 400 });
    }
    const bookingDate = normalizeDateValue(d).slice(0, 10);

    if (!isSupabaseConfigured()) {
      // create a dev booking and return it
      const newBooking = {
        id: uuidv4(),
        appointment_number: Math.floor(100000 + Math.random() * 900000).toString(),
        service_id: body.serviceId,
        service_name: body.serviceName,
        service_price: body.servicePrice,
        staff_id: body.staffId || null,
        staff_name: body.staffName || null,
        booking_date: bookingDate,
        booking_time: body.time,
        customer_name: body.name,
        customer_phone: body.phone,
        customer_email: body.email || null,
        notes: body.notes || null,
        status: "Pending",
        created_at: new Date().toISOString(),
      };
      DEV_BOOKINGS.unshift(newBooking);
      return NextResponse.json({ ok: true, booking: normalizeBooking(newBooking) });
    }

    const { data, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        service_id: body.serviceId,
        service_name: body.serviceName,
        service_price: body.servicePrice,
        staff_id: body.staffId,
        staff_name: body.staffName,
        booking_date: bookingDate,
        booking_time: body.time,
        customer_name: body.name,
        customer_phone: body.phone,
        customer_email: body.email,
        notes: body.notes,
      })
      .select("*")
      .single();

    if (error || !data) {
      console.error("[Booking API] insert error:", error);
      return NextResponse.json({ ok: false, error: error?.message || "Could not save booking." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, booking: normalizeBooking(data) });
  } catch (err: any) {
    console.error("[Booking API] Error:", err);
    return NextResponse.json({ ok: false, error: err?.message || "Booking failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, bookings: DEV_BOOKINGS.map(normalizeBooking) });
    }

    const { data, error } = await supabaseAdmin
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Booking API] get error:", error);
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, bookings: data.map(normalizeBooking) });
  } catch (err: any) {
    console.error("[Booking API] Error:", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not load bookings." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body as { id?: string; status?: string };

    if (!id || !status) {
      return NextResponse.json({ ok: false, error: "Booking ID and status are required." }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const idx = DEV_BOOKINGS.findIndex((b) => b.id === id);
      if (idx === -1) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
      DEV_BOOKINGS[idx].status = status;
      return NextResponse.json({ ok: true, booking: normalizeBooking(DEV_BOOKINGS[idx]) });
    }

    const { data, error } = await supabaseAdmin
      .from("bookings")
      .update({ status })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      console.error("[Booking API] patch error:", error);
      return NextResponse.json({ ok: false, error: error?.message || "Could not update booking." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, booking: normalizeBooking(data) });
  } catch (err: any) {
    console.error("[Booking API] Error:", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not update booking." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "Booking ID is required." }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const idx = DEV_BOOKINGS.findIndex((b) => b.id === id);
      if (idx === -1) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
      const [deleted] = DEV_BOOKINGS.splice(idx, 1);
      return NextResponse.json({ ok: true, booking: normalizeBooking(deleted) });
    }

    const { data, error } = await supabaseAdmin
      .from("bookings")
      .delete()
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      console.error("[Booking API] delete error:", error);
      return NextResponse.json({ ok: false, error: error?.message || "Could not delete booking." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, booking: normalizeBooking(data) });
  } catch (err: any) {
    console.error("[Booking API] Error:", err);
    return NextResponse.json({ ok: false, error: err?.message || "Could not delete booking." }, { status: 500 });
  }
}
