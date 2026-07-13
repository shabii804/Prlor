import { create } from "zustand";
import { persist } from "zustand/middleware";

// ============================================================================
// Logo Store — admin-customizable logo text style
// ============================================================================

export type LogoStyle = {
  text: string;           // The logo text (e.g. "NISHO'S")
  subtitle: string;       // Subtitle (e.g. "SALON · AI")
  fontFamily: string;     // CSS font-family
  color: string;          // Text color (hex)
  fontSize: string;       // e.g. "2rem"
  letterSpacing: string;  // e.g. "0.05em"
  italic: boolean;
};

const DEFAULT: LogoStyle = {
  text: "NISHO'S",
  subtitle: "S A L O N  ·  A I",
  fontFamily: "var(--font-playfair), Georgia, serif",
  color: "#c9a961", // gold
  fontSize: "1.875rem",
  letterSpacing: "0.02em",
  italic: false,
};

const FONT_OPTIONS = [
  { label: "Playfair (Default)", value: "var(--font-playfair), Georgia, serif" },
  { label: "Cormorant", value: "var(--font-cormorant), Georgia, serif" },
  { label: "Geist Sans", value: "var(--font-geist-sans), system-ui, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: '"Times New Roman", serif' },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Courier (Mono)", value: '"Courier New", monospace' },
  { label: "Impact", value: "Impact, sans-serif" },
];

const COLOR_OPTIONS = [
  { label: "Gold (Default)", value: "#c9a961" },
  { label: "Rose Gold", value: "#b76e79" },
  { label: "Black", value: "#0a0a0a" },
  { label: "White", value: "#ffffff" },
  { label: "Deep Plum", value: "#2c1a23" },
  { label: "Silver", value: "#c0c0c0" },
  { label: "Bronze", value: "#cd7f32" },
  { label: "Pink", value: "#e8b4b8" },
];

interface LogoState {
  style: LogoStyle;
  update: (patch: Partial<LogoStyle>) => void;
  reset: () => void;
}

export const useLogo = create<LogoState>()(
  persist(
    (set) => ({
      style: DEFAULT,
      update: (patch) => set((st) => ({ style: { ...st.style, ...patch } })),
      reset: () => set({ style: DEFAULT }),
    }),
    { name: "nisho-logo" }
  )
);

export { FONT_OPTIONS, COLOR_OPTIONS };
