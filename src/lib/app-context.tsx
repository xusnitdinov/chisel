import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  loadFavorites,
  loadRecent,
  loadHelpSeen,
  saveFavorites,
  saveToolState,
  getToolState,
  type ToolSaveMap,
  loadSaves,
} from "./storage";

type Theme = "light" | "dark";

type AppState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  favorites: string[];
  recent: string[];
  saves: ToolSaveMap;
  toast: string | null;
  toggleFavorite: (id: string) => void;
  markRecent: (id: string) => void;
  persistTool: (toolId: string, value: string) => void;
  readTool: (toolId: string) => string;
  showToast: (msg: string) => void;
  hasSeenHelp: (id: string) => boolean;
  markHelpSeen: (id: string) => void;
};

const THEME_KEY = "chisel.theme";

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "light";
    const t = readTheme();
    applyTheme(t);
    return t;
  });
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [recent, setRecent] = useState<string[]>(() => loadRecent());
  const [saves, setSaves] = useState<ToolSaveMap>(() => loadSaves());
  const [helpSeen, setHelpSeen] = useState<string[]>(() => loadHelpSeen());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [id, ...prev];
      saveFavorites(next);
      return next;
    });
  }, []);

  const markRecent = useCallback((id: string) => {
    setRecent((prev) => {
      if (prev[0] === id) return prev;
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 12);
      try {
        localStorage.setItem("chisel.recent", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const persistTool = useCallback(
    (toolId: string, value: string) => {
      saveToolState(toolId, value);
      setSaves((prev) => ({ ...prev, [toolId]: value }));
      showToast("Saved on this device");
    },
    [showToast],
  );

  const readTool = useCallback(
    (toolId: string) => saves[toolId] ?? getToolState(toolId),
    [saves],
  );

  const hasSeenHelp = useCallback(
    (id: string) => helpSeen.includes(id),
    [helpSeen],
  );

  const markHelpSeen = useCallback((id: string) => {
    setHelpSeen((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem("chisel.helpSeen", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo<AppState>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      favorites,
      recent,
      saves,
      toast,
      toggleFavorite,
      markRecent,
      persistTool,
      readTool,
      showToast,
      hasSeenHelp,
      markHelpSeen,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      favorites,
      recent,
      saves,
      toast,
      toggleFavorite,
      markRecent,
      persistTool,
      readTool,
      showToast,
      hasSeenHelp,
      markHelpSeen,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
