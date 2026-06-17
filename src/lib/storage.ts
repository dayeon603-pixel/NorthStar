// ============================================================================
// localStorage persistence layer
// ============================================================================

import type { NorthstarState } from '../types';

const KEY = 'northstar-os:v1';

export function loadState(): NorthstarState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as NorthstarState;
  } catch (e) {
    console.error('[Northstar] loadState failed', e);
    return null;
  }
}

export function saveState(state: NorthstarState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      ...state,
      updatedAt: new Date().toISOString(),
    }));
  } catch (e) {
    console.error('[Northstar] saveState failed', e);
  }
}

export function clearState(): void {
  localStorage.removeItem(KEY);
}

export function exportStateJSON(state: NorthstarState): string {
  return JSON.stringify(state, null, 2);
}

export function importStateJSON(json: string): NorthstarState | null {
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as NorthstarState;
  } catch {
    return null;
  }
}
