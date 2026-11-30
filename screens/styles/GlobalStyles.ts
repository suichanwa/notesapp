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

export type PresetThemeAccent = Exclude<ThemeAccent, "custom">;

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function mixRgb(
  base: { r: number; g: number; b: number },
  tint: { r: number; g: number; b: number },
  weight: number
): string {
  return rgbToHex(
    base.r * (1 - weight) + tint.r * weight,
    base.g * (1 - weight) + tint.g * weight,
    base.b * (1 - weight) + tint.b * weight
  );
}

export function buildCustomPalette(
  accentHex: string,
  isDark: boolean
): ThemePalette {
  const rgb = hexToRgb(accentHex) ?? { r: 226, g: 52, b: 13 };
  const normalizedHex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  const onAccent = luminance > 0.62 ? "#111111" : "#FFFFFF";

  if (isDark) {
    const black = { r: 5, g: 5, b: 6 };
    const surf = { r: 16, g: 16, b: 18 };
    const elev = { r: 27, g: 27, b: 30 };
    const sys = { r: 34, g: 34, b: 38 };
    return {
      bg: mixRgb(black, rgb, 0.04),
      surface: mixRgb(surf, rgb, 0.06),
      surfaceElevated: mixRgb(elev, rgb, 0.08),
      system: mixRgb(sys, rgb, 0.09),
      border: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.24)`,
      divider: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.18)`,
      textHeading: "#F5F5F7",
      textSecondary: "rgba(245, 245, 247, 0.64)",
      accent: normalizedHex,
      accentSoft: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.18)`,
      onAccent,
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    };
  }

  const white = { r: 255, g: 255, b: 255 };
  const lightSurf = { r: 245, g: 245, b: 247 };
  const lightSys = { r: 235, g: 235, b: 238 };
  return {
    bg: mixRgb(white, rgb, 0.025),
    surface: mixRgb(lightSurf, rgb, 0.06),
    surfaceElevated: "#FFFFFF",
    system: mixRgb(lightSys, rgb, 0.08),
    border: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`,
    divider: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`,
    textHeading: "#171719",
    textSecondary: "rgba(23, 23, 25, 0.62)",
    accent: normalizedHex,
    accentSoft: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.13)`,
    onAccent,
    danger: "#DC2626",
    dangerSoft: "rgba(220, 38, 38, 0.12)",
    success: "#16A34A",
    overlay: "rgba(0, 0, 0, 0.45)",
  };
}

export const THEME_PALETTES: Record<
  PresetThemeAccent,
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
  purple: {
    dark: {
      bg: "#08040E",
      surface: "#140D1F",
      surfaceElevated: "#1F1530",
      system: "#271B3B",
      border: "rgba(155, 114, 214, 0.28)",
      divider: "rgba(155, 114, 214, 0.2)",
      textHeading: "#F4EEFC",
      textSecondary: "rgba(244, 238, 252, 0.64)",
      accent: "#A855F7",
      accentSoft: "rgba(168, 85, 247, 0.18)",
      onAccent: "#FFFFFF",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#FCF9FF",
      surface: "#F3ECFA",
      surfaceElevated: "#FFFFFF",
      system: "#EAE0F7",
      border: "rgba(130, 80, 200, 0.22)",
      divider: "rgba(130, 80, 200, 0.15)",
      textHeading: "#1E1230",
      textSecondary: "rgba(30, 18, 48, 0.62)",
      accent: "#9333EA",
      accentSoft: "rgba(147, 51, 234, 0.13)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
  rose: {
    dark: {
      bg: "#0E0307",
      surface: "#1B0B12",
      surfaceElevated: "#29121C",
      system: "#331723",
      border: "rgba(214, 102, 138, 0.28)",
      divider: "rgba(214, 102, 138, 0.2)",
      textHeading: "#FDEEF3",
      textSecondary: "rgba(253, 238, 243, 0.64)",
      accent: "#F43F5E",
      accentSoft: "rgba(244, 63, 94, 0.18)",
      onAccent: "#FFFFFF",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#FFF9FB",
      surface: "#FCEEF3",
      surfaceElevated: "#FFFFFF",
      system: "#F7E1E9",
      border: "rgba(200, 70, 110, 0.22)",
      divider: "rgba(200, 70, 110, 0.15)",
      textHeading: "#2A0F19",
      textSecondary: "rgba(42, 15, 25, 0.62)",
      accent: "#E11D48",
      accentSoft: "rgba(225, 29, 72, 0.13)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
  teal: {
    dark: {
      bg: "#020C0C",
      surface: "#0A1A1A",
      surfaceElevated: "#122828",
      system: "#173232",
      border: "rgba(74, 158, 154, 0.28)",
      divider: "rgba(74, 158, 154, 0.2)",
      textHeading: "#EBF9F8",
      textSecondary: "rgba(235, 249, 248, 0.64)",
      accent: "#14B8A6",
      accentSoft: "rgba(20, 184, 166, 0.18)",
      onAccent: "#021412",
      danger: "#EF4444",
      dangerSoft: "rgba(239, 68, 68, 0.16)",
      success: "#22C55E",
      overlay: "rgba(0, 0, 0, 0.65)",
    },
    light: {
      bg: "#F7FFFE",
      surface: "#EAF7F6",
      surfaceElevated: "#FFFFFF",
      system: "#DCEFED",
      border: "rgba(20, 140, 130, 0.22)",
      divider: "rgba(20, 140, 130, 0.15)",
      textHeading: "#0C2120",
      textSecondary: "rgba(12, 33, 32, 0.62)",
      accent: "#0D9488",
      accentSoft: "rgba(13, 148, 136, 0.13)",
      onAccent: "#FFFFFF",
      danger: "#DC2626",
      dangerSoft: "rgba(220, 38, 38, 0.12)",
      success: "#16A34A",
      overlay: "rgba(0, 0, 0, 0.45)",
    },
  },
};

export const THEME_ACCENTS: {
  id: PresetThemeAccent;
  label: string;
  swatch: string;
}[] = [
  { id: "orange", label: "Orange", swatch: "#E2340D" },
  { id: "grey", label: "Grey", swatch: "#8C8C8C" },
  { id: "green", label: "Green", swatch: "#22C55E" },
  { id: "blue", label: "Blue", swatch: "#1D9BF0" },
  { id: "yellow", label: "Yellow", swatch: "#EAB308" },
  { id: "purple", label: "Purple", swatch: "#A855F7" },
  { id: "rose", label: "Rose", swatch: "#F43F5E" },
  { id: "teal", label: "Teal", swatch: "#14B8A6" },
];

export const CUSTOM_PALETTE_SWATCHES: string[] = [
  "#FF5722",
  "#F97316",
  "#F59E0B",
  "#84CC16",
  "#10B981",
  "#06B6D4",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#D946EF",
  "#EC4899",
  "#EF4444",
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
