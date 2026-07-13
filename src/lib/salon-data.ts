// ============================================================================
// Nisho's Salon — Central Data Layer
// ============================================================================

export type Service = {
  id: string;
  name: string;
  category: "Hair" | "Facial" | "Makeup" | "Nails" | "Waxing" | "Spa" | "Bridal";
  duration: string;
  price: number; // PKR
  originalPrice?: number;
  description: string;
  longDescription?: string;
  trending?: boolean;
  premium?: boolean;
  icon: string; // emoji or lucide name
  image: string; // professional photography
  included: string[]; // what's included
};

export const services: Service[] = [
  {
    id: "s1",
    name: "Royal Bridal Makeup",
    category: "Bridal",
    duration: "4 hrs",
    price: 85000,
    originalPrice: 110000,
    description: "Full bridal package with HD makeup, hair styling, draping & touch-ups.",
    longDescription: "Our signature Royal Bridal experience — a complete transformation curated by Nisho Khan herself. We begin with a skin prep ritual, followed by flawless HD makeup that lasts 14+ hours, intricate hair styling with optional extensions, traditional draping, and a final touch-up kit for your big day. Includes a pre-wedding trial session.",
    trending: true,
    premium: true,
    icon: "👰",
    image: "https://images.unsplash.com/photo-1607602132700-068258431c6c?w=900&h=600&fit=crop",
    included: [
      "HD long-wear makeup (14+ hours)",
      "Bridal hair styling with extensions",
      "Saree/lehenga draping",
      "Pre-wedding trial session",
      "Touch-up kit to take home",
      "False lashes & airbrush contouring",
    ],
  },
  {
    id: "s2",
    name: "Keratin Hair Treatment",
    category: "Hair",
    duration: "3 hrs",
    price: 25000,
    originalPrice: 32000,
    description: "Brazilian keratin therapy for silky, frizz-free hair that lasts months.",
    longDescription: "Transform frizzy, unmanageable hair into silky, mirror-smooth locks with our premium Brazilian keratin treatment. Uses formaldehyde-free formula infused with argan oil and keratin proteins. Results last 4–6 months with proper aftercare. Includes wash, blow-dry, and flat-iron sealing.",
    trending: true,
    premium: true,
    icon: "💇‍♀️",
    image: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&h=600&fit=crop",
    included: [
      "Formaldehyde-free keratin formula",
      "Argan oil deep conditioning",
      "Professional wash & blow-dry",
      "Flat-iron sealing",
      "Aftercare sulfate-free shampoo",
      "Styling tips from master artist",
    ],
  },
  {
    id: "s3",
    name: "Hydra Glow Facial",
    category: "Facial",
    duration: "90 min",
    price: 8500,
    originalPrice: 11000,
    description: "Deep hydration facial with hyaluronic acid & 24K gold serum.",
    longDescription: "Walk in dull, walk out glowing. Our most-loved facial deeply hydrates with multi-weight hyaluronic acid, exfoliates gently with fruit enzymes, and finishes with a 24K gold serum infusion for instant radiance. Suitable for all skin types, including sensitive skin.",
    trending: true,
    icon: "✨",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&h=600&fit=crop",
    included: [
      "Deep cleanse & enzyme exfoliation",
      "Hyaluronic acid hydration mask",
      "24K gold serum infusion",
      "Lymphatic drainage massage",
      "LED light therapy (red)",
      "Sunscreen + moisturizer finish",
    ],
  },
  {
    id: "s4",
    name: "Luxury Manicure & Pedicure",
    category: "Nails",
    duration: "75 min",
    price: 5500,
    description: "Spa-grade nail care with paraffin wax, exfoliation & gel polish.",
    longDescription: "A spa-grade nail ritual that pampers hands and feet. Begins with a warm aromatherapy soak, followed by exfoliation, paraffin wax dip for deep moisture, cuticle care, shape & buff, massage with shea butter cream, and your choice of gel polish from our 80+ shade collection.",
    icon: "💅",
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&h=600&fit=crop",
    included: [
      "Aromatherapy soak",
      "Full exfoliation & paraffin wax",
      "Cuticle care & nail shaping",
      "Shea butter hand/foot massage",
      "Gel polish (80+ shades)",
      "Quick-dry finish",
    ],
  },
  {
    id: "s5",
    name: "Hair Spa & Scalp Therapy",
    category: "Spa",
    duration: "60 min",
    price: 6500,
    description: "Ayurvedic scalp massage with hot oil & deep conditioning mask.",
    longDescription: "An ancient Ayurvedic ritual reborn for modern stress. Warm herb-infused oil is massaged into the scalp with marma-point techniques to stimulate circulation, followed by a deep-conditioning hair mask, steam therapy, and a relaxing head, neck & shoulder massage. Rejuvenates hair follicles and calms the mind.",
    icon: "🧖‍♀️",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=900&h=600&fit=crop",
    included: [
      "Warm herb-infused oil application",
      "Marma-point scalp massage (25 min)",
      "Deep-conditioning hair mask",
      "Steam therapy",
      "Neck & shoulder massage",
      "Wash & blow-dry finish",
    ],
  },
  {
    id: "s6",
    name: "Full Body Waxing",
    category: "Waxing",
    duration: "90 min",
    price: 7500,
    description: "Roll-on rich wax with after-care lotion & soothing gel.",
    longDescription: "Silky smooth skin from head to toe. We use premium roll-on rich wax that grips hair, not skin — minimizing pain and irritation. Includes pre-wax cleansing, post-wax soothing gel with aloe vera, and an after-care lotion to prevent ingrowns. All waxing performed in a private, hygienic room with single-use applicators.",
    icon: "🌸",
    image: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=900&h=600&fit=crop",
    included: [
      "Arms, legs, underarms & full body",
      "Roll-on rich wax (hypoallergenic)",
      "Pre-wax cleanse & post-wax soothing",
      "Aloe vera calming gel",
      "After-care lotion (prevent ingrowns)",
      "Single-use hygienic applicators",
    ],
  },
  {
    id: "s7",
    name: "Party Glam Makeup",
    category: "Makeup",
    duration: "90 min",
    price: 15000,
    originalPrice: 18000,
    description: "Smudge-proof HD party makeup with lashes & contouring.",
    longDescription: "Camera-ready glam for any event — shaadi, engagement, party, or photoshoot. Smudge-proof HD foundation, sculpted contouring, sultry smokey or soft-cut eyes, premium false lashes, and a long-wear lip color of your choice. Includes hairstyling add-on option.",
    trending: true,
    icon: "💋",
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=600&fit=crop",
    included: [
      "HD smudge-proof foundation",
      "Sculpted contour & highlight",
      "Smokey or cut-crease eye makeup",
      "Premium false lashes",
      "Long-wear lip color",
      "Setting spray for 10+ hr wear",
    ],
  },
  {
    id: "s8",
    name: "Balayage & Highlights",
    category: "Hair",
    duration: "4 hrs",
    price: 22000,
    originalPrice: 28000,
    description: "Hand-painted highlights for a sun-kissed dimensional look.",
    longDescription: "The art of balayage — free-hand painting that creates soft, sun-kissed dimension with seamlessly blended roots. Choose from caramel, honey, ash, rose gold, or fashion shades. Includes Olaplex bond treatment to protect hair integrity, toner for the perfect shade, gloss finish, and blow-dry styling.",
    premium: true,
    icon: "🎨",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=600&fit=crop",
    included: [
      "Free-hand balayage painting",
      "Olaplex bond protection",
      "Custom toner for perfect shade",
      "Gloss finish for shine",
      "Wash, tone & blow-dry",
      "Color-care aftercare kit",
    ],
  },
  {
    id: "s9",
    name: "Diamond Glow Facial",
    category: "Facial",
    duration: "120 min",
    price: 18000,
    description: "Diamond-tip microdermabrasion with vitamin C infusion.",
    longDescription: "Our most advanced facial — combines diamond-tip microdermabrasion to resurface skin, vitamin C infusion to brighten, hyaluronic acid for deep hydration, and a lifting massage. Visible improvement in fine lines, pigmentation, and texture after one session. Recommended monthly for cumulative results.",
    premium: true,
    icon: "💎",
    image: "https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=900&h=600&fit=crop",
    included: [
      "Diamond-tip microdermabrasion",
      "Vitamin C brightening infusion",
      "Hyaluronic acid hydration",
      "Lymphatic drainage + lifting massage",
      "LED light therapy (red + blue)",
      "Eye & lip treatment",
    ],
  },
  {
    id: "s10",
    name: "Nail Art Extension",
    category: "Nails",
    duration: "120 min",
    price: 9500,
    description: "Gel extensions with custom 3D art, crystals & chrome finish.",
    longDescription: "Express your style with bespoke nail extensions. Choose from gel-X, acrylic, or polygel extensions in any length and shape. Our master nail artist creates custom 3D art, hand-painted designs, Swarovski crystal embellishments, and chrome/mirror finishes. Includes consultation, application, cuticle care, and top coat.",
    trending: true,
    icon: "💎",
    image: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900&h=600&fit=crop",
    included: [
      "Gel-X, acrylic, or polygel extensions",
      "Custom shape & length (almond/coffin/stiletto)",
      "Hand-painted 3D art",
      "Swarovski crystal embellishments",
      "Chrome or mirror finish option",
      "Cuticle care + top coat",
    ],
  },
  {
    id: "s11",
    name: "Mehndi Application",
    category: "Bridal",
    duration: "3 hrs",
    price: 12000,
    description: "Intricate bridal mehndi by master artists with organic cone.",
    longDescription: "Bridal mehndi is an heirloom — our master henna artist Zara creates intricate, personalized designs that tell your love story. Uses 100% organic Rajasthani henna cone for deep, lasting stain. Includes both hands (front + back), both feet, and a custom motif incorporating initials of bride & groom.",
    icon: "🌿",
    image: "https://images.unsplash.com/photo-1610030469983-981550a3f8a5?w=900&h=600&fit=crop",
    included: [
      "Both hands (front + back)",
      "Both feet (front)",
      "Custom bride & groom initials motif",
      "100% organic Rajasthani henna",
      "Eucalyptus oil for darker stain",
      "After-care balm",
    ],
  },
  {
    id: "s12",
    name: "Pre-Bridal Glow Package",
    category: "Bridal",
    duration: "6 hrs",
    price: 45000,
    originalPrice: 60000,
    description: "Multi-session skincare, polish, massage & hair prep for brides.",
    longDescription: "A complete bridal glow journey spread across 3 sessions over 4 weeks before your big day. Includes 3 facials (Diamond Glow + Hydra Glow + Bridal Radiance), full body polish, hair spa & scalp therapy, manicure + pedicure, threading, waxing, and a final touch-up plan. Designed for radiant skin, hair, and nails on your wedding day.",
    premium: true,
    icon: "💝",
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=600&fit=crop",
    included: [
      "3 premium facials (4 weeks program)",
      "Full body polish & glow mask",
      "Hair spa & scalp therapy",
      "Manicure + pedicure",
      "Full body waxing + threading",
      "Personalized bridal glow calendar",
    ],
  },
];

// ============================================================================
export type Staff = {
  id: string;
  name: string;
  role: string;
  specialization: string[];
  experience: number;
  rating: number;
  reviews: number;
  image: string;
  portfolio: string[];
  workingHours: string;
  onVacation?: boolean;
  availability: "Available" | "Busy" | "Off";
};

export const staff: Staff[] = [
  {
    id: "st1",
    name: "Nisho Khan",
    role: "Founder & Master Bridal Artist",
    specialization: ["Bridal Makeup", "HD Glam", "Hair Styling"],
    experience: 12,
    rating: 4.9,
    reviews: 432,
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&h=600&fit=crop",
    portfolio: ["bridal1", "bridal2", "bridal3"],
    workingHours: "10:00 AM - 8:00 PM",
    availability: "Available",
  },
  {
    id: "st2",
    name: "Ayesha Malik",
    role: "Senior Hair Stylist",
    specialization: ["Balayage", "Keratin", "Hair Color"],
    experience: 8,
    rating: 4.8,
    reviews: 287,
    image: "https://images.unsplash.com/photo-1559548331-f9cb98001426?w=600&h=600&fit=crop",
    portfolio: ["hair1", "hair2", "hair3"],
    workingHours: "11:00 AM - 9:00 PM",
    availability: "Available",
  },
  {
    id: "st3",
    name: "Sana Tariq",
    role: "Facial & Skincare Expert",
    specialization: ["Hydra Facial", "Diamond Glow", "Skin Therapy"],
    experience: 6,
    rating: 4.9,
    reviews: 198,
    image: "https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=600&h=600&fit=crop",
    portfolio: ["facial1", "facial2"],
    workingHours: "10:00 AM - 7:00 PM",
    availability: "Busy",
  },
  {
    id: "st4",
    name: "Mariam Javed",
    role: "Nail Art Specialist",
    specialization: ["Gel Extensions", "3D Nail Art", "Chrome Nails"],
    experience: 5,
    rating: 4.7,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=600&fit=crop",
    portfolio: ["nail1", "nail2", "nail3"],
    workingHours: "12:00 PM - 8:00 PM",
    availability: "Available",
  },
  {
    id: "st5",
    name: "Zara Sheikh",
    role: "Mehndi & Bridal Artist",
    specialization: ["Bridal Mehndi", "Arabic Henna", "Indian Henna"],
    experience: 9,
    rating: 4.9,
    reviews: 312,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=600&fit=crop",
    portfolio: ["mehndi1", "mehndi2"],
    workingHours: "10:00 AM - 9:00 PM",
    availability: "Off",
  },
  {
    id: "st6",
    name: "Hira Aslam",
    role: "Makeup & Party Glam Artist",
    specialization: ["Party Makeup", "Engagement Glam", "Soft Glam"],
    experience: 7,
    rating: 4.8,
    reviews: 224,
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&h=600&fit=crop",
    portfolio: ["party1", "party2"],
    workingHours: "11:00 AM - 9:00 PM",
    availability: "Available",
  },
];

// ============================================================================
export type Package = {
  id: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  duration: string;
  features: string[];
  popular?: boolean;
  badge?: string;
  gradient: string;
  image: string;
};

export const packages: Package[] = [
  {
    id: "p1",
    name: "Royal Bridal Package",
    tagline: "Complete wedding day transformation",
    price: 195000,
    originalPrice: 250000,
    duration: "8 hrs · 3 sessions",
    features: [
      "Bridal HD Makeup & Hair",
      "Mehndi (Both Hands & Feet)",
      "Pre-Bridal Glow Facial",
      "Manicure, Pedicure & Waxing",
      "Two Touch-up Sessions",
      "Trial Session Included",
      "Free Draping & Accessories",
    ],
    popular: true,
    badge: "Most Loved",
    gradient: "from-rose-gold/30 to-gold/20",
    image: "https://images.unsplash.com/photo-1607602132700-068258431c6c?w=900&h=600&fit=crop",
  },
  {
    id: "p2",
    name: "Glow Package",
    tagline: "Radiance for any occasion",
    price: 32000,
    originalPrice: 42000,
    duration: "4 hrs",
    features: [
      "Hydra Glow Facial",
      "Party Makeup",
      "Hair Styling",
      "Manicure",
      "Eyebrow Threading",
    ],
    badge: "Trending",
    gradient: "from-soft-pink/40 to-cream",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&h=600&fit=crop",
  },
  {
    id: "p3",
    name: "Student Glow Up",
    tagline: "Affordable glam for students",
    price: 12500,
    duration: "2 hrs",
    features: [
      "Express Facial",
      "Soft Party Makeup",
      "Hair Styling",
      "Manicure",
    ],
    badge: "Best Value",
    gradient: "from-cream to-soft-pink/30",
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&h=600&fit=crop",
  },
  {
    id: "p4",
    name: "Luxury Skin Package",
    tagline: "Premium skin rejuvenation",
    price: 55000,
    originalPrice: 70000,
    duration: "5 hrs",
    features: [
      "Diamond Glow Facial",
      "Chemical Peel",
      "LED Light Therapy",
      "Eye Treatment",
      "Neck & Decolletage Care",
      "Home Care Kit",
    ],
    badge: "Premium",
    gradient: "from-gold/30 to-rose-gold/20",
    image: "https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=900&h=600&fit=crop",
  },
  {
    id: "p5",
    name: "Hair Transformation",
    tagline: "Complete hair makeover",
    price: 48000,
    originalPrice: 60000,
    duration: "6 hrs",
    features: [
      "Hair Cut & Style",
      "Keratin Treatment",
      "Balayage / Highlights",
      "Hair Spa",
      "Scalp Therapy",
      "Premium Products",
    ],
    gradient: "from-rose-gold/20 to-gold/30",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=600&fit=crop",
  },
  {
    id: "p6",
    name: "Monthly Membership",
    tagline: "Year-round beauty care",
    price: 35000,
    duration: "Per month",
    features: [
      "4 Facials / Month",
      "2 Hair Styling Sessions",
      "Unlimited Manicure",
      "Priority Booking",
      "15% Off All Services",
      "Birthday Gift",
    ],
    badge: "Best for Regulars",
    gradient: "from-gold/20 to-rose-gold/30",
    image: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900&h=600&fit=crop",
  },
];

// ============================================================================
export type GalleryItem = {
  id: string;
  category: "Mehndi" | "Mayun" | "Nikkah" | "Baraat" | "Walima" | "Engagement";
  image: string;
  title: string;
  bride?: string;
};

export const bridalGallery: GalleryItem[] = [
  { id: "g1", category: "Baraat", image: "https://images.unsplash.com/photo-1607602132700-068258431c6c?w=800&h=1000&fit=crop", title: "Royal Red Bridal", bride: "Aiman" },
  { id: "g2", category: "Mehndi", image: "https://images.unsplash.com/photo-1610030469983-981550a3f8a5?w=800&h=1000&fit=crop", title: "Mehndi Sunshine Glow", bride: "Saba" },
  { id: "g3", category: "Nikkah", image: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800&h=1000&fit=crop", title: "Pastel Nikkah Look", bride: "Hira" },
  { id: "g4", category: "Walima", image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&h=1000&fit=crop", title: "Walima Crystal Glam", bride: "Mahnoor" },
  { id: "g5", category: "Mayun", image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=1000&fit=crop", title: "Mayun Yellow Magic", bride: "Rabia" },
  { id: "g6", category: "Engagement", image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&h=1000&fit=crop", title: "Engagement Soft Glow", bride: "Anum" },
  { id: "g7", category: "Baraat", image: "https://images.unsplash.com/photo-1595956553066-fe24a8c33395?w=800&h=1000&fit=crop", title: "Maroon Baraat Bride", bride: "Fatima" },
  { id: "g8", category: "Mehndi", image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&h=1000&fit=crop", title: "Floral Mehndi Day", bride: "Zainab" },
  { id: "g9", category: "Nikkah", image: "https://images.unsplash.com/photo-1561489413-985b06da5bee?w=800&h=1000&fit=crop", title: "Ivory Nikkah Elegance", bride: "Sara" },
];

// ============================================================================
export const beforeAfterImages = [
  {
    id: "ba1",
    title: "Bridal Transformation",
    before: "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=900&h=600&fit=crop&q=80",
    after: "https://images.unsplash.com/photo-1607602132700-068258431c6c?w=900&h=600&fit=crop&q=80",
    description: "Complete bridal glam with HD makeup & hair styling — lasts 14+ hours",
  },
  {
    id: "ba2",
    title: "Hair Color Makeover",
    before: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&h=600&fit=crop&q=80",
    after: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=600&fit=crop&q=80",
    description: "Caramel balayage with deep conditioning — dimensional yet natural",
  },
  {
    id: "ba3",
    title: "Skin Glow Up",
    before: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&h=600&fit=crop&q=80",
    after: "https://images.unsplash.com/photo-1614116894378-53c1f4dc7c0a?w=900&h=600&fit=crop&q=80",
    description: "Diamond glow facial with vitamin C infusion — visible radiance after 1 session",
  },
];

// ============================================================================
export const videoGallery = [
  { id: "v1", thumb: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=900&fit=crop", title: "Bridal Glam Reveal", views: "245K", duration: "0:32" },
  { id: "v2", thumb: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=900&fit=crop", title: "Quick Hair Tutorial", views: "180K", duration: "0:45" },
  { id: "v3", thumb: "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=600&h=900&fit=crop", title: "Nail Art Process", views: "320K", duration: "0:28" },
  { id: "v4", thumb: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=900&fit=crop", title: "Facial Steps", views: "156K", duration: "0:52" },
  { id: "v5", thumb: "https://images.unsplash.com/photo-1607602132700-068258431c6c?w=600&h=900&fit=crop", title: "Wedding Day Look", views: "410K", duration: "0:38" },
];

// ============================================================================
export type LoyaltyTier = {
  name: string;
  minPoints: number;
  color: string;
  perks: string[];
  icon: string;
};

export const loyaltyTiers: LoyaltyTier[] = [
  {
    name: "Bronze",
    minPoints: 0,
    color: "#cd7f32",
    icon: "🥉",
    perks: ["5% off on services", "Birthday gift", "Early access to offers"],
  },
  {
    name: "Silver",
    minPoints: 1000,
    color: "#c0c0c0",
    icon: "🥈",
    perks: ["10% off all services", "Free monthly manicure", "Priority support"],
  },
  {
    name: "Gold",
    minPoints: 5000,
    color: "#c9a961",
    icon: "🥇",
    perks: ["15% off + free facial", "Free hair spa monthly", "Priority booking"],
  },
  {
    name: "Diamond",
    minPoints: 15000,
    color: "#b9f2ff",
    icon: "💎",
    perks: ["25% off + free service monthly", "VIP lounge access", "Personal beauty advisor", "Anniversary gift"],
  },
];

// ============================================================================
export type MembershipPlan = {
  id: string;
  name: string;
  price: number;
  period: string;
  color: string;
  popular?: boolean;
  features: string[];
};

export const membershipPlans: MembershipPlan[] = [
  {
    id: "m1",
    name: "Silver Beauty Club",
    price: 15000,
    period: "/month",
    color: "#c0c0c0",
    features: ["Priority Booking", "10% Discount", "Birthday Offer", "Free Consultation"],
  },
  {
    id: "m2",
    name: "Gold Beauty Club",
    price: 28000,
    period: "/month",
    color: "#c9a961",
    popular: true,
    features: ["Priority Booking", "15% Discount", "Free Monthly Facial", "Birthday & Anniversary Gift", "Exclusive Packages"],
  },
  {
    id: "m3",
    name: "Luxury Platinum Club",
    price: 55000,
    period: "/month",
    color: "#e5e4e2",
    features: ["VIP Priority Booking", "25% Discount", "2 Free Services Monthly", "Personal Beauty Advisor", "VIP Lounge", "All Festival Offers"],
  },
];

// ============================================================================
export type Review = {
  id: string;
  name: string;
  rating: number;
  service: string;
  text: string;
  date: string;
  image: string;
};

export const reviews: Review[] = [
  { id: "r1", name: "Aiman Ali", rating: 5, service: "Royal Bridal Makeup", text: "Nisho's team made my wedding day unforgettable. The makeup lasted 14 hours without a single touch-up. Truly luxurious experience!", date: "2 weeks ago", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop" },
  { id: "r2", name: "Sara Khan", rating: 5, service: "Keratin Treatment", text: "My hair has never looked this silky. The keratin treatment was worth every rupee. Salon is super clean and the staff is professional.", date: "1 month ago", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop" },
  { id: "r3", name: "Hira Tariq", rating: 5, service: "Hydra Glow Facial", text: "Walked in dull and tired, walked out glowing! The 24K gold serum facial is magical. Will definitely return.", date: "3 weeks ago", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop" },
  { id: "r4", name: "Mahnoor Riaz", rating: 5, service: "Balayage", text: "Ayesha understood exactly what I wanted. The balayage is so natural and dimensional. Best hair experience in Lahore.", date: "1 week ago", image: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=200&h=200&fit=crop" },
  { id: "r5", name: "Rabia Anwar", rating: 5, service: "Pre-Bridal Package", text: "From skin prep to mehndi, every session felt premium. The team is so caring and skilled. Highly recommend for every bride-to-be!", date: "5 days ago", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&h=200&fit=crop" },
];

// ============================================================================
// Mock admin dashboard data
export const adminStats = {
  todayAppointments: 18,
  completedToday: 7,
  cancelledToday: 2,
  pendingToday: 9,
  monthlyRevenue: 1845000,
  popularServices: [
    { name: "Royal Bridal Makeup", count: 42, revenue: 3570000 },
    { name: "Hydra Glow Facial", count: 128, revenue: 1088000 },
    { name: "Keratin Treatment", count: 36, revenue: 900000 },
    { name: "Party Glam Makeup", count: 89, revenue: 1335000 },
    { name: "Balayage & Highlights", count: 31, revenue: 682000 },
  ],
  weeklyRevenue: [
    { day: "Mon", value: 145000 },
    { day: "Tue", value: 220000 },
    { day: "Wed", value: 175000 },
    { day: "Thu", value: 280000 },
    { day: "Fri", value: 340000 },
    { day: "Sat", value: 425000 },
    { day: "Sun", value: 260000 },
  ],
  recentAppointments: [
    { id: "APT-0012", customer: "Aiman Ali", service: "Royal Bridal Makeup", staff: "Nisho Khan", time: "10:00 AM", status: "Completed" },
    { id: "APT-0013", customer: "Sara Khan", service: "Keratin Treatment", staff: "Ayesha Malik", time: "11:30 AM", status: "In Progress" },
    { id: "APT-0014", customer: "Hira Tariq", service: "Hydra Glow Facial", staff: "Sana Tariq", time: "1:00 PM", status: "Pending" },
    { id: "APT-0015", customer: "Mahnoor Riaz", service: "Balayage", staff: "Ayesha Malik", time: "2:30 PM", status: "Confirmed" },
    { id: "APT-0016", customer: "Rabia Anwar", service: "Party Makeup", staff: "Hira Aslam", time: "4:00 PM", status: "Pending" },
    { id: "APT-0017", customer: "Anum Saeed", service: "Manicure + Pedicure", staff: "Mariam Javed", time: "5:30 PM", status: "Confirmed" },
  ],
  notifications: [
    { id: "n1", text: "New booking from Aiman Ali for Royal Bridal Makeup", time: "5 min ago", type: "booking" },
    { id: "n2", text: "Sana Tariq marked as available", time: "20 min ago", type: "staff" },
    { id: "n3", text: "Monthly revenue target 92% achieved", time: "1 hr ago", type: "alert" },
    { id: "n4", text: "New 5-star review from Rabia Anwar", time: "2 hrs ago", type: "review" },
  ],
};

// ============================================================================
export const customerStats = {
  name: "Aiman Ali",
  tier: "Gold",
  points: 6420,
  nextTierPoints: 15000,
  totalBookings: 24,
  totalSpent: 387000,
  loyaltyProgress: 42,
  recentBookings: [
    { id: "APT-0098", service: "Royal Bridal Makeup", date: "Dec 12, 2025", status: "Completed", staff: "Nisho Khan" },
    { id: "APT-0091", service: "Hydra Glow Facial", date: "Nov 28, 2025", status: "Completed", staff: "Sana Tariq" },
    { id: "APT-0085", service: "Hair Spa", date: "Nov 14, 2025", status: "Completed", staff: "Ayesha Malik" },
    { id: "APT-0105", service: "Party Glam Makeup", date: "Dec 22, 2025", status: "Upcoming", staff: "Hira Aslam" },
  ],
  favoriteServices: ["Hydra Glow Facial", "Royal Bridal Makeup", "Hair Spa"],
  referralCode: "AIMAN2025",
  referrals: 5,
};

// ============================================================================
export const chatbotSuggestions = [
  "What services do you offer?",
  "How much is bridal makeup?",
  "What are your opening hours?",
  "Where are you located?",
  "Do you have any offers?",
  "Can I book an appointment?",
];

export const salonInfo = {
  name: "Nisho's Salon",
  tagline: "Where AI Meets Artistry",
  address: "M-Block, Gulberg III, Lahore, Pakistan",
  phone: "+92 300 1234567",
  whatsapp: "+92 300 1234567",
  email: "hello@nishossalon.pk",
  hours: [
    { day: "Monday - Friday", time: "10:00 AM - 9:00 PM" },
    { day: "Saturday", time: "10:00 AM - 10:00 PM" },
    { day: "Sunday", time: "12:00 PM - 8:00 PM" },
  ],
  social: {
    instagram: "@nishossalon",
    tiktok: "@nishossalon",
    facebook: "NishosSalon",
  },
  mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3401.234567!2d74.3436!3d31.5204!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391903e678c5eefb%3A0x0!2sGulberg%20III%2C%20Lahore!5e0!3m2!1sen!2s!4v1700000000000",
};
