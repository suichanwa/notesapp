import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeAccent } from "../types/app";
import {
  THEME_PALETTES,
  ThemePalette,
  buildCustomPalette,
  hexToRgb,
} from "../screens/styles/GlobalStyles";

const THEME_STORAGE_KEY = "@notesapp_theme_v1";

interface ThemeContextValue {
  isDark: boolean;
  accentName: ThemeAccent;
  customAccentHex: string;
  theme: ThemePalette;
  isThemeReady: boolean;
  toggleTheme: () => void;
  setDarkMode: (dark: boolean) => void;
  setAccentName: (accent: ThemeAccent) => void;
  setCustomAccentHex: (hex: string) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: true,
  accentName: "orange",
  customAccentHex: "#6366F1",
  theme: THEME_PALETTES.orange.dark,
  isThemeReady: false,
  toggleTheme: () => {},
  setDarkMode: () => {},
  setAccentName: () => {},
  setCustomAccentHex: () => {},
});

const VALID_ACCENTS: ThemeAccent[] = [
  "orange",
  "grey",
  "blue",
  "green",
  "yellow",
  "purple",
  "rose",
  "teal",
  "custom",
];

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isDark, setIsDark] = useState(true);
  const [accentName, setAccentNameState] = useState<ThemeAccent>("orange");
  const [customAccentHex, setCustomAccentHexState] = useState("#6366F1");
  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.isDark === "boolean") {
            setIsDark(parsed.isDark);
          }
          if (VALID_ACCENTS.includes(parsed.accentName)) {
            setAccentNameState(parsed.accentName);
          }
          if (
            typeof parsed.customAccentHex === "string" &&
            hexToRgb(parsed.customAccentHex)
          ) {
            setCustomAccentHexState(parsed.customAccentHex);
          }
        }
      } catch (err) {
        console.warn("Failed to load theme preference:", err);
      } finally {
        if (active) setIsThemeReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback(
    (nextDark: boolean, nextAccent: ThemeAccent, nextCustomHex: string) => {
      AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({
          isDark: nextDark,
          accentName: nextAccent,
          customAccentHex: nextCustomHex,
        })
      ).catch((err) => console.warn("Failed to save theme preference:", err));
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      persist(next, accentName, customAccentHex);
      return next;
    });
  }, [accentName, customAccentHex, persist]);

  const setDarkMode = useCallback(
    (dark: boolean) => {
      setIsDark(dark);
      persist(dark, accentName, customAccentHex);
    },
    [accentName, customAccentHex, persist]
  );

  const setAccentName = useCallback(
    (accent: ThemeAccent) => {
      setAccentNameState(accent);
      persist(isDark, accent, customAccentHex);
    },
    [isDark, customAccentHex, persist]
  );

  const setCustomAccentHex = useCallback(
    (hex: string) => {
      const normalized = hex.startsWith("#") ? hex : `#${hex}`;
      if (!hexToRgb(normalized)) return;
      setCustomAccentHexState(normalized.toUpperCase());
      setAccentNameState("custom");
      persist(isDark, "custom", normalized.toUpperCase());
    },
    [isDark, persist]
  );

  const theme = useMemo(() => {
    if (accentName === "custom") {
      return buildCustomPalette(customAccentHex, isDark);
    }
    return isDark
      ? THEME_PALETTES[accentName].dark
      : THEME_PALETTES[accentName].light;
  }, [accentName, customAccentHex, isDark]);

  const value = useMemo(
    () => ({
      isDark,
      accentName,
      customAccentHex,
      theme,
      isThemeReady,
      toggleTheme,
      setDarkMode,
      setAccentName,
      setCustomAccentHex,
    }),
    [
      isDark,
      accentName,
      customAccentHex,
      theme,
      isThemeReady,
      toggleTheme,
      setDarkMode,
      setAccentName,
      setCustomAccentHex,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
