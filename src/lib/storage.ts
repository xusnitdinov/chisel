const FAVORITES_KEY = "chisel.favorites";
const RECENT_KEY = "chisel.recent";
const SAVES_KEY = "chisel.saves";
const HELP_SEEN_KEY = "chisel.helpSeen";

export type ToolSaveMap = Record<string, string>;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadFavorites(): string[] {
  return readJson<string[]>(FAVORITES_KEY, []);
}

export function saveFavorites(ids: string[]) {
  writeJson(FAVORITES_KEY, ids);
}

export function loadRecent(): string[] {
  return readJson<string[]>(RECENT_KEY, []);
}

export function pushRecent(id: string) {
  const next = [id, ...loadRecent().filter((x) => x !== id)].slice(0, 12);
  writeJson(RECENT_KEY, next);
  return next;
}

export function loadSaves(): ToolSaveMap {
  return readJson<ToolSaveMap>(SAVES_KEY, {});
}

export function saveToolState(toolId: string, value: string) {
  const map = loadSaves();
  map[toolId] = value;
  writeJson(SAVES_KEY, map);
}

export function getToolState(toolId: string) {
  return loadSaves()[toolId] ?? "";
}

export function loadHelpSeen(): string[] {
  return readJson<string[]>(HELP_SEEN_KEY, []);
}

export function markHelpSeen(toolId: string) {
  const seen = loadHelpSeen();
  if (seen.includes(toolId)) return seen;
  const next = [...seen, toolId];
  writeJson(HELP_SEEN_KEY, next);
  return next;
}

export function hasHelpSeen(toolId: string) {
  return loadHelpSeen().includes(toolId);
}
