import type { HistoryEntry } from '../types';
import { DEMO_HISTORY_ENTRIES } from '../data/content';

const HISTORY_KEY = 'safeclick_check_history_v1';
const HISTORY_INITIALIZED_KEY = 'safeclick_history_seeded_v1';
const QUIZ_BEST_KEY = 'safeclick_quiz_best_v1';

export function loadHistory(): HistoryEntry[] {
  try {
    const initialized = localStorage.getItem(HISTORY_INITIALIZED_KEY);
    if (!initialized) {
      localStorage.setItem(HISTORY_INITIALIZED_KEY, 'true');
      localStorage.setItem(HISTORY_KEY, JSON.stringify(DEMO_HISTORY_ENTRIES));
      return DEMO_HISTORY_ENTRIES;
    }

    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return DEMO_HISTORY_ENTRIES;
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_INITIALIZED_KEY, 'true');
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 30)));
  } catch {
    // Ignore storage quota or private-browsing failures cleanly
  }
}

export function clearStoredHistory(): void {
  try {
    localStorage.setItem(HISTORY_INITIALIZED_KEY, 'true');
    localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
  } catch {
    // Ignore storage errors cleanly
  }
}

export function loadBestQuizScore(): number | null {
  try {
    const raw = localStorage.getItem(QUIZ_BEST_KEY);
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveBestQuizScore(score: number): number {
  const prev = loadBestQuizScore();
  const best = prev === null ? score : Math.max(prev, score);
  try {
    localStorage.setItem(QUIZ_BEST_KEY, String(best));
  } catch {
    // Ignore storage errors cleanly
  }
  return best;
}
