import { ThemeAccent } from "../../types/app";

/* Fonts */
export const FontFamily = {
  captions: "PublicSans-Medium",
  body: "PublicSans-Regular",
  bodyItalic: "PublicSans-Italic",
  bodyBold: "PublicSans-Bold",
  bodyBoldItalic: "PublicSans-BoldItalic",
  screenHeader: "PublicSans-SemiBold",
  interSemiBold: "Inter-SemiBold",
  header5: "PublicSans-SemiBold",
  menu: "PublicSans-Regular",
  action: "PublicSans-Medium",
};

/* Font sizes */
export const FontSize = {
  captions_size: 11,
  size_smi: 13,
  body_size: 15,
  action_size: 17,
  header5_size: 17,
  menu_size: 16,
  title_size: 22,
};

export interface ThemePalette {
  bg: string;
  surface: string;
  surfaceElevated: string;
  system: string;
  border: string;
  divider: string;
  textHeading: string;
  textSecondary: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  danger: string;
  dangerSoft: string;
  success: string;
  overlay: string;
}

export const THEME_PALETTES: Record<
  ThemeAccent,
  { dark: ThemePalette; light: ThemePalette }
> = {
  orange: {
    dark: {
      bg: "#030000",
      surface: "#100E0D",
      surfaceElevated: "#1B1716",
      system: "#201D1D",
      border: "rgba(105, 90, 86, 0.28)",
      divider: "rgba(105, 90, 86, 0.22)",
      textHeading: "#F6EDEB",
      textSecondary: "rgba(250, 236, 232, 0.62)",
      accent: "#E2340D",
      accentSoft: "rgba(226, 52, 13, 0.16)",
      onAccent: "#FFFFFF",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#FFFCFC",
      surface: "#F6EFEE",
      surfaceElevated: "#FFFFFF",
      system: "#EFE6E4",
      border: "rgba(105, 90, 86, 0.2)",
      divider: "rgba(105, 90, 86, 0.16)",
      textHeading: "#1C1412",
      textSecondary: "rgba(28, 20, 18, 0.62)",
      accent: "#E2340D",
      accentSoft: "rgba(226, 52, 13, 0.12)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
  grey: {
    dark: {
      bg: "#080808",
      surface: "#141414",
      surfaceElevated: "#1F1F1F",
      system: "#242424",
      border: "rgba(163, 163, 163, 0.22)",
      divider: "rgba(163, 163, 163, 0.18)",
      textHeading: "#F5F5F5",
      textSecondary: "rgba(245, 245, 245, 0.62)",
      accent: "#A3A3A3",
      accentSoft: "rgba(163, 163, 163, 0.18)",
      onAccent: "#080808",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#FCFCFC",
      surface: "#F2F2F2",
      surfaceElevated: "#FFFFFF",
      system: "#E8E8E8",
      border: "rgba(120, 120, 120, 0.22)",
      divider: "rgba(120, 120, 120, 0.16)",
      textHeading: "#141414",
      textSecondary: "rgba(20, 20, 20, 0.62)",
      accent: "#404040",
      accentSoft: "rgba(64, 64, 64, 0.12)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
  blue: {
    dark: {
      bg: "#02090D",
      surface: "#0A151B",
      surfaceElevated: "#12222B",
      system: "#162731",
      border: "rgba(86, 122, 144, 0.28)",
      divider: "rgba(86, 122, 144, 0.22)",
      textHeading: "#EAF4FA",
      textSecondary: "rgba(234, 244, 250, 0.62)",
      accent: "#1D9BF0",
      accentSoft: "rgba(29, 155, 240, 0.16)",
      onAccent: "#FFFFFF",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#F8FCFF",
      surface: "#EDF5FA",
      surfaceElevated: "#FFFFFF",
      system: "#E2EFF7",
      border: "rgba(40, 100, 140, 0.2)",
      divider: "rgba(40, 100, 140, 0.15)",
      textHeading: "#0D1B24",
      textSecondary: "rgba(13, 27, 36, 0.62)",
      accent: "#0E81CF",
      accentSoft: "rgba(14, 129, 207, 0.12)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
  green: {
    dark: {
      bg: "#020D07",
      surface: "#0B1A11",
      surfaceElevated: "#13291C",
      system: "#183022",
      border: "rgba(80, 138, 102, 0.28)",
      divider: "rgba(80, 138, 102, 0.22)",
      textHeading: "#EBFAF0",
      textSecondary: "rgba(235, 250, 240, 0.62)",
      accent: "#22C55E",
      accentSoft: "rgba(34, 197, 94, 0.16)",
      onAccent: "#021409",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#F8FFF9",
      surface: "#ECF7EF",
      surfaceElevated: "#FFFFFF",
      system: "#E0F2E5",
      border: "rgba(40, 120, 70, 0.2)",
      divider: "rgba(40, 120, 70, 0.15)",
      textHeading: "#0D2114",
      textSecondary: "rgba(13, 33, 20, 0.62)",
      accent: "#16A34A",
      accentSoft: "rgba(22, 163, 74, 0.12)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
  yellow: {
    dark: {
      bg: "#0D0B02",
      surface: "#1A170A",
      surfaceElevated: "#282311",
      system: "#302A15",
      border: "rgba(148, 132, 76, 0.28)",
      divider: "rgba(148, 132, 76, 0.22)",
      textHeading: "#FAF6E6",
      textSecondary: "rgba(250, 246, 230, 0.64)",
      accent: "#EAB308",
      accentSoft: "rgba(234, 179, 8, 0.16)",
      onAccent: "#141002",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#FFFEF7",
      surface: "#F7F3E4",
      surfaceElevated: "#FFFFFF",
      system: "#EFE8D0",
      border: "rgba(148, 124, 48, 0.22)",
      divider: "rgba(148, 124, 48, 0.16)",
      textHeading: "#211C0A",
      textSecondary: "rgba(33, 28, 10, 0.62)",
      accent: "#CA8A04",
      accentSoft: "rgba(202, 138, 4, 0.13)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
};

export const THEME_ACCENTS: {
  id: ThemeAccent;
  label: string;
  swatch: string;
}[] = [
  { id: "orange", label: "Orange", swatch: "#E2340D" },
  { id: "grey", label: "Grey", swatch: "#8C8C8C" },
  { id: "green", label: "Green", swatch: "#22C55E" },
  { id: "blue", label: "Blue", swatch: "#1D9BF0" },
  { id: "yellow", label: "Yellow", swatch: "#EAB308" },
];

export const NOTE_TEXT_COLORS: { label: string; value: string | null }[] = [
  { label: "Default", value: null },
  { label: "Flame", value: "#F97316" },
  { label: "Coral", value: "#EF4444" },
  { label: "Amber", value: "#EAB308" },
  { label: "Emerald", value: "#22C55E" },
  { label: "Sky", value: "#38BDF8" },
  { label: "Violet", value: "#A855F7" },
  { label: "Rose", value: "#EC4899" },
];

export const NOTE_CARD_TINTS: {
  label: string;
  dark: string | null;
  light: string | null;
  swatch: string;
}[] = [
  { label: "Default", dark: null, light: null, swatch: "transparent" },
  { label: "Ember", dark: "#221210", light: "#FDECE8", swatch: "#E2340D" },
  { label: "Ocean", dark: "#0D1D29", light: "#E6F4FE", swatch: "#1D9BF0" },
  { label: "Forest", dark: "#0D2115", light: "#E7F9EE", swatch: "#22C55E" },
  { label: "Honey", dark: "#241F0B", light: "#FEF7DC", swatch: "#EAB308" },
  { label: "Plum", dark: "#1E1229", light: "#F3E8FF", swatch: "#A855F7" },
];

/* Legacy compatibility constants */
export const Color = {
  orangeDarkBg: "#030000",
  orangeDarkTextHeading: "#f6edeb",
  orangeDarkTextSecondary: "rgba(250, 236, 232, 0.62)",
  orangeDarkAccent: "#e2340d",
  orangeDarkSystem: "#201d1d",
  orangeDarkSurface: "#100e0d",
  orangeDarkSecondary: "rgba(250, 236, 232, 0.62)",
  colorDimgray: "rgba(105, 90, 86, 0.2)",
  colorDarkgray: "rgba(163, 163, 163, 0.2)",
};

/* Gaps */
export const Gap = {
  gap_sm: 8,
  gap_md: 10,
};

/* Paddings */
export const Padding = {
  p_9xs: 4,
  p_base: 16,
  p_5xs: 8,
  p_xs: 12,
};

/* Borders */
export const Border = {
  br_3xs: 10,
  br_xs: 12,
  br_base: 12,
};

/* Margins */
export const Margin = {
  margin_md: 10,
};
