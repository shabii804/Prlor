// Shared WhatsApp booking helper.
// Every "Book Now" button across the site routes here — opens WhatsApp with
// a pre-filled, context-rich booking request message.

import { salonInfo, services, packages, staff } from "./salon-data";

/**
 * Build a pre-filled WhatsApp booking link.
 * If serviceId/staffId is provided, the message includes those details.
 */
export function bookOnWhatsApp(opts?: { serviceId?: string; staffId?: string }): string {
  const phone = salonInfo.whatsapp.replace(/[^0-9]/g, "");

  // Resolve service / package / staff
  const service = opts?.serviceId
    ? services.find((s) => s.id === opts.serviceId) ||
      packages.find((p) => p.id === opts.serviceId)
    : null;
  const artist = opts?.staffId ? staff.find((s) => s.id === opts.staffId) : null;

  const lines: string[] = [
    `Hi ${salonInfo.name}! 💖`,
    ``,
    `I'd like to book an appointment.`,
  ];

  if (service) {
    lines.push(``, `*Service:* ${service.name}`, `*Price:* Rs ${service.price.toLocaleString()}`);
    if ("duration" in service) lines.push(`*Duration:* ${service.duration}`);
  }
  if (artist) {
    lines.push(``, `*Preferred Artist:* ${artist.name}`);
  }

  lines.push(
    ``,
    `Please share available time slots. Thank you! ✨`,
    ``,
    `— Sent from ${salonInfo.name} website`
  );

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${phone}?text=${text}`;
}

/** Convenience: open WhatsApp in a new tab */
export function openWhatsAppBooking(opts?: { serviceId?: string; staffId?: string }): void {
  if (typeof window === "undefined") return;
  window.open(bookOnWhatsApp(opts), "_blank", "noopener,noreferrer");
}
