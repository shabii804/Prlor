import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Nisho's Salon AI — Luxury Beauty Studio in Pakistan",
  description: "Pakistan's most premium AI-powered beauty salon. Bridal makeup, hair transformation, luxury facials, nail art & AI beauty consultation. Book your glamour experience today.",
  keywords: ["Nisho's Salon", "luxury salon Pakistan", "bridal makeup", "hair salon", "beauty studio", "AI beauty consultation", "facial", "nail art", "Lahore salon", "Karachi salon"],
  authors: [{ name: "Nisho's Salon" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Nisho's Salon AI — Luxury Beauty Studio",
    description: "Pakistan's most premium AI-powered beauty salon. Book your glamour experience.",
    url: "https://nishossalon.pk",
    siteName: "Nisho's Salon",
    type: "website",
    locale: "en_PK",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nisho's Salon AI — Luxury Beauty Studio",
    description: "Pakistan's most premium AI-powered beauty salon.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  name: "Nisho's Salon",
  description: "Luxury AI-powered beauty salon in Pakistan",
  address: {
    "@type": "PostalAddress",
    addressCountry: "PK",
    addressLocality: "Lahore",
  },
  priceRange: "PKR 2,000 - PKR 200,000",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
      opens: "10:00",
      closes: "21:00",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${cormorant.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
