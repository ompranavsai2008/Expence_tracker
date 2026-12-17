import { createEmptyState } from "./demoData";
import { AppState } from "./types";

const STORAGE_KEY = "levelup_wallet_state_v1";

export function loadAppState(): AppState {
  if (typeof window === "undefined") {
    return createEmptyState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyState();
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const empty = createEmptyState();
    return {
      ...empty,
      ...parsed,
      challenge: parsed.challenge ?? empty.challenge,
    };
  } catch {
    return createEmptyState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearAppState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
