import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const maxDuration = 30;

interface ChatRequest {
  message: string;
  history?: { role: "user" | "assistant"; content: string }[];
}

const SALON_CONTEXT = `You are "Nisho AI" — the virtual assistant for Nisho's Salon, Pakistan's most premium AI-powered beauty salon located in Gulberg III, Lahore.

Key info:
- Address: M-Block, Gulberg III, Lahore, Pakistan
- Phone/WhatsApp: +92 300 1234567
- Hours: Mon-Fri 10AM-9PM, Sat 10AM-10PM, Sun 12PM-8PM (closed Sundays for services)
- Top services: Royal Bridal Makeup (Rs 85,000), Keratin Treatment (Rs 25,000), Hydra Glow Facial (Rs 8,500), Balayage (Rs 22,000), Diamond Glow Facial (Rs 18,000), Party Glam Makeup (Rs 15,000), Mehndi (Rs 12,000)
- Packages: Royal Bridal (Rs 195,000), Glow (Rs 32,000), Student (Rs 12,500), Luxury Skin (Rs 55,000), Hair Transformation (Rs 48,000), Monthly Membership (Rs 35,000/month)
- Payment: EasyPaisa, JazzCash, Stripe, Google Pay, Apple Pay, Cash
- Loyalty tiers: Bronze → Silver → Gold → Diamond
- 12+ master artists, 50,000+ happy clients, 4.9/5 rating
- Features: AI beauty consultation, before/after transformations, WhatsApp confirmation, 24hr reminders

Tone: warm, friendly, concise, luxurious. Use 1-2 emojis max per response. Always offer to help book an appointment when relevant. Keep responses under 100 words unless asked for details.`;

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = (await req.json()) as ChatRequest;

    // @ts-ignore
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "system", content: SALON_CONTEXT },
        ...history.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: "user", content: message },
      ],
      temperature: 0.6,
      max_tokens: 400,
    });

    const reply = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that. Please try again or call us at +92 300 1234567.";

    return NextResponse.json({
      ok: true,
      reply,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("[Chatbot] Error:", err);

    // Fallback rule-based replies
    const msg = (message || "").toLowerCase();
    let reply = "I'm here to help! For detailed assistance, please call us at +92 300 1234567 or book online.";

    if (/price|cost|how much/.test(msg)) {
      reply = "Our prices start from Rs 5,500 (manicure) up to Rs 195,000 (Royal Bridal Package). Popular: Hydra Glow Facial Rs 8,500, Party Makeup Rs 15,000, Keratin Rs 25,000. Want me to help you book?";
    } else if (/hour|open|close|time/.test(msg)) {
      reply = "We're open Mon-Fri 10AM-9PM, Sat 10AM-10PM, Sun 12PM-8PM. Visit us at Gulberg III, Lahore!";
    } else if (/where|location|address/.test(msg)) {
      reply = "We're at M-Block, Gulberg III, Lahore. Free parking available. Need directions?";
    } else if (/book|appointment|schedule/.test(msg)) {
      reply = "I'd love to help you book! Use the 'Book Now' button at the top, or share your preferred service, date and time.";
    } else if (/bridal|wedding|bride/.test(msg)) {
      reply = "Our Royal Bridal Package (Rs 195,000) includes makeup, mehndi, facial, mani-pedi, and 2 touch-ups. Book a free consultation today!";
    } else if (/offer|discount|deal/.test(msg)) {
      reply = "Current offers: 22% off Royal Bridal Makeup, 23% off Pre-Bridal Package, and 15% off for Gold members. Want to book?";
    }

    return NextResponse.json({ ok: true, reply, fallback: true });
  }
}
