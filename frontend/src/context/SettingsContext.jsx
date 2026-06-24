import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const SettingsContext = createContext(null);

const KEYS = {
  theme: "invenza.theme",
  lowStock: "invenza.lowStock",
  view: "invenza.view",
};

function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
}

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => read(KEYS.theme, "dark"));
  const [lowStockThreshold, setLowStockThreshold] = useState(() =>
    Number(read(KEYS.lowStock, "10"))
  );
  const [defaultView, setDefaultView] = useState(() => read(KEYS.view, "list"));

  // Apply the theme to <html> and persist it.
  useEffect(() => {
    const el = document.documentElement;
    if (theme === "light") el.classList.add("light");
    else el.classList.remove("light");
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      /* ignore quota / privacy errors */
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.lowStock, String(lowStockThreshold));
    } catch {
      /* ignore */
    }
  }, [lowStockThreshold]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.view, defaultView);
    } catch {
      /* ignore */
    }
  }, [defaultView]);

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    []
  );

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      lowStockThreshold,
      setLowStockThreshold: (n) =>
        setLowStockThreshold(Math.max(0, Number(n) || 0)),
      defaultView,
      setDefaultView,
    }),
    [theme, toggleTheme, lowStockThreshold, defaultView]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within a SettingsProvider");
  return ctx;
}
