import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const maxDuration = 60;

interface ConsultationRequest {
  imageData?: string; // base64 data URL
  preferences?: string;
  occasion?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ConsultationRequest;

    // Build a context-rich prompt
    const occasion = body.occasion || "everyday glam";
    const preferences = body.preferences || "no specific preference";

    const systemPrompt = `You are Nisho — an AI Beauty Consultant for Nisho's Salon, Pakistan's most premium AI-powered beauty studio. You give sophisticated, personalized beauty advice to clients.

Your tone: warm, professional, and luxurious — like a high-end beauty advisor at a Parisian salon. Keep responses concise but rich in detail. Use emoji sparingly for elegance.

Format your response as clean markdown with sections for each recommendation. Always recommend services that exist in a typical premium salon: hair styling, hair color, facials, skincare, bridal makeup, nail color, beauty routines.`;

    const userPrompt = body.imageData
      ? `A client has uploaded a photo for AI beauty consultation. Their occasion: "${occasion}". Their preferences: "${preferences}".

Please provide personalized recommendations in these EXACT sections (use ## for headers):

## 👱‍♀️ Hair Style
Recommend a flattering haircut/style with brief reasoning. Mention estimated price range in PKR.

## 🎨 Hair Color
Suggest a complementary hair color (balayage, highlights, global, etc.) with shade name.

## ✨ Facial
Recommend a facial treatment suited to their skin type.

## 🌸 Skin Care
Suggest a daily skincare routine (morning + evening) with product categories.

## 👰 Bridal Makeup
Suggest a bridal makeup look (if relevant for wedding/engagement occasion).

## 💅 Nail Color
Recommend a nail color and finish that matches their style.

## 📋 Beauty Routine
Suggest a weekly beauty maintenance routine.

End with a friendly closing and invitation to book at Nisho's Salon. Keep it concise — each section max 2-3 sentences.`
      : `A client is seeking beauty consultation. Occasion: "${occasion}". Preferences: "${preferences}".

Please provide general beauty recommendations in these EXACT sections (use ## for headers): ## 👱‍♀️ Hair Style, ## 🎨 Hair Color, ## ✨ Facial, ## 🌸 Skin Care, ## 👰 Bridal Makeup, ## 💅 Nail Color, ## 📋 Beauty Routine.

Each section: 2-3 sentences max. End with a friendly closing inviting them to book at Nisho's Salon.`;

    // @ts-ignore - sdk default export pattern
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const recommendation = completion.choices[0]?.message?.content || "I apologize — I couldn't generate recommendations at the moment. Please try again.";

    return NextResponse.json({
      ok: true,
      recommendation,
      occasion,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("[AI Consultation] Error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: err?.message || "Failed to generate consultation",
        // Fallback content
        recommendation: `## 👱‍♀️ Hair Style
A soft layered cut with face-framing pieces would beautifully enhance your features. Estimated: PKR 3,500–6,000.

## 🎨 Hair Color
Caramel balayage with subtle honey tones — dimensional yet natural-looking. Estimated: PKR 18,000–25,000.

## ✨ Facial
Our signature Hydra Glow Facial with 24K gold serum for instant radiance. PKR 8,500.

## 🌸 Skin Care
Morning: gentle cleanser, vitamin C serum, moisturizer, SPF 50. Evening: double cleanse, retinol (pm), night cream.

## 👰 Bridal Makeup
For your occasion, a soft glam look with dewy base, defined eyes, and nude-rose lips would be perfect.

## 💅 Nail Color
Soft rose-gold or chrome pink — elegant and on-trend. PKR 5,500 with gel extensions.

## 📋 Beauty Routine
Weekly: 1 facial, 1 hair spa, bi-weekly manicure. Monthly: hair treatment + nail refill.

We'd love to pamper you at Nisho's Salon. Book your appointment today! 💖`,
      },
      { status: 200 }
    );
  }
}
