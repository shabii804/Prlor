import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface BookingRequest {
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  appointmentNumber: string;
}

// In-memory store (would be DB in production)
const bookings: BookingRequest[] = [];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as BookingRequest;

    // Basic validation
    if (!body.serviceId || !body.staffId || !body.date || !body.time || !body.name || !body.phone) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Save booking
    bookings.push(body);

    // In production: trigger WhatsApp API, email, SMS, admin notification here
    console.log(`[Booking] New appointment ${body.appointmentNumber} for ${body.name}`);

    return NextResponse.json({
      ok: true,
      appointmentNumber: body.appointmentNumber,
      message: "Booking received. WhatsApp confirmation sent.",
      // Mock automation log
      automations: [
        { type: "whatsapp", status: "sent", to: body.phone },
        { type: "admin_notification", status: "sent" },
        { type: "email", status: body.email ? "sent" : "skipped" },
        { type: "reminder_24h", status: "scheduled" },
        { type: "reminder_2h", status: "scheduled" },
      ],
    });
  } catch (err: any) {
    console.error("[Booking API] Error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Booking failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    total: bookings.length,
    recent: bookings.slice(-5),
  });
}
