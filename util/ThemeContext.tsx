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
import { THEME_PALETTES, ThemePalette } from "../screens/styles/GlobalStyles";

const THEME_STORAGE_KEY = "@notesapp_theme_v1";

interface ThemeContextValue {
  isDark: boolean;
  accentName: ThemeAccent;
  theme: ThemePalette;
  isThemeReady: boolean;
  toggleTheme: () => void;
  setDarkMode: (dark: boolean) => void;
  setAccentName: (accent: ThemeAccent) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: true,
  accentName: "orange",
  theme: THEME_PALETTES.orange.dark,
  isThemeReady: false,
  toggleTheme: () => {},
  setDarkMode: () => {},
  setAccentName: () => {},
});

const VALID_ACCENTS: ThemeAccent[] = [
  "orange",
  "grey",
  "blue",
  "green",
  "yellow",
];

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isDark, setIsDark] = useState(true);
  const [accentName, setAccentNameState] = useState<ThemeAccent>("orange");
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

  const persist = useCallback((nextDark: boolean, nextAccent: ThemeAccent) => {
    AsyncStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ isDark: nextDark, accentName: nextAccent })
    ).catch((err) => console.warn("Failed to save theme preference:", err));
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      persist(next, accentName);
      return next;
    });
  }, [accentName, persist]);

  const setDarkMode = useCallback(
    (dark: boolean) => {
      setIsDark(dark);
      persist(dark, accentName);
    },
    [accentName, persist]
  );

  const setAccentName = useCallback(
    (accent: ThemeAccent) => {
      setAccentNameState(accent);
      persist(isDark, accent);
    },
    [isDark, persist]
  );

  const theme = useMemo(
    () =>
      isDark
        ? THEME_PALETTES[accentName].dark
        : THEME_PALETTES[accentName].light,
    [accentName, isDark]
  );

  const value = useMemo(
    () => ({
      isDark,
      accentName,
      theme,
      isThemeReady,
      toggleTheme,
      setDarkMode,
      setAccentName,
    }),
    [
      isDark,
      accentName,
      theme,
      isThemeReady,
      toggleTheme,
      setDarkMode,
      setAccentName,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
