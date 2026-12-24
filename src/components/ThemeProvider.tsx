import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { safeStorage } from "@/lib/browser";

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  // Reading localStorage can THROW, not just return null, when site data is
  // blocked (embedded webviews, Chrome with all cookies blocked, enterprise
  // policy). This runs in a useState initialiser in the outermost provider,
  // so an unguarded throw white-screened the app before anything painted.
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = safeStorage.get(storageKey);
    // Validate rather than cast: a stale or hand-edited value like "sepia"
    // used to be added to the root element, leaving no theme class at all.
    return stored === "light" || stored === "dark" || stored === "system"
      ? stored
      : defaultTheme;
  });

  useEffect(() => {
    const root = window.document.documentElement;

    const apply = (resolved: "light" | "dark") => {
      root.classList.remove("light", "dark");
      root.classList.add(resolved);
    };

    if (theme !== "system") {
      apply(theme);
      return;
    }

    // "system" has to keep tracking the OS, otherwise it means "whatever the
    // system was when you last chose it" — it would not follow macOS auto
    // dark at sunset or Windows night mode.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => apply(mq.matches ? "dark" : "light");
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: (next: Theme) => {
        safeStorage.set(storageKey, next);
        setThemeState(next);
      },
    }),
    [theme, storageKey],
  );

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};