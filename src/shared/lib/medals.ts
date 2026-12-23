import { useSyncExternalStore } from "react";

export type MedalId =
  | "first_step"
  | "party_soul"
  | "collector"
  | "op_skipper"
  | "marathoner"
  | "night_owl";

const STORAGE_KEY = "syncpai-site-medals";
const EMPTY: readonly MedalId[] = [];
const listeners = new Set<() => void>();

let earned: readonly MedalId[] = read();

function read(): readonly MedalId[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(raw) ? raw : EMPTY;
  } catch {
    return EMPTY;
  }
}

function commit(next: readonly MedalId[]) {
  earned = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Приватный режим: медали проживут до перезагрузки
  }
  listeners.forEach((listener) => listener());
}

/** Выдаёт медаль один раз. Повторный вызов ничего не делает. */
export function awardMedal(id: MedalId) {
  if (!earned.includes(id)) commit([...earned, id]);
}

export function resetMedals() {
  commit(EMPTY);
}

export function useMedals(): readonly MedalId[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => earned
  );
}
