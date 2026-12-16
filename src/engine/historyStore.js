const HISTORY_STORAGE_KEY = 'matrixlab_time_machine_v1';
const MAX_HISTORY = 30;

export function createInitialHistoryState() {
  return {
    entries: [],
    cursor: -1, // points to the active entry in entries (0 = newest)
  };
}

export function loadHistoryState() {
  try {
    if (typeof localStorage === 'undefined') return createInitialHistoryState();
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return createInitialHistoryState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.entries)) return createInitialHistoryState();
    return {
      entries: parsed.entries,
      cursor: typeof parsed.cursor === 'number' ? parsed.cursor : parsed.entries.length > 0 ? 0 : -1,
    };
  } catch {
    return createInitialHistoryState();
  }
}

export function saveHistoryState(state) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

export function pushHistoryEntry(prev, entry) {
  // If user undid steps and records a new calculation, branch from current cursor
  const activeSlice = prev.cursor > 0 ? prev.entries.slice(prev.cursor) : prev.entries;
  const newItem = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  const nextEntries = [newItem, ...activeSlice].slice(0, MAX_HISTORY);
  return {
    entries: nextEntries,
    cursor: 0,
  };
}

export function undoHistory(prev) {
  if (prev.entries.length === 0 || prev.cursor >= prev.entries.length - 1) return prev;
  return { ...prev, cursor: prev.cursor + 1 };
}

export function redoHistory(prev) {
  if (prev.entries.length === 0 || prev.cursor <= 0) return prev;
  return { ...prev, cursor: prev.cursor - 1 };
}
