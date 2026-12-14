import { useSyncExternalStore } from "react";

export type Progress = {
  xp: number; streak: number; last: string; stars: Record<string, number>;
  lang: "hi" | "mr"; mute: boolean; voice: boolean; name?: string;
};
const KEY = "aw";
const DEFAULT: Progress = { xp: 0, streak: 0, last: "", stars: {}, lang: "hi", mute: false, voice: true };

let state: Progress = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { state = { ...DEFAULT, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Progress>) }; } catch { /* ignore */ }
}
export function getProgress(): Progress { load(); return state; }
export function setProgress(fn: (p: Progress) => Progress) {
  load(); state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
export function useProgress(): Progress {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, getProgress, () => DEFAULT);
}

/** 0 mistakes → 3 stars, 1–2 → 2 stars, more → 1 star. */
export function starsFor(mistakes: number): number { return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1; }
export function xpFor(stars: number): number { return 10 + stars * 5; }
export function isUnlocked(p: Progress, level: number): boolean { return level === 0 || (p.stars[String(level - 1)] ?? 0) > 0; }

/** Apply a passed level: add XP, keep best stars, update the daily streak. */
export function applyWin(p: Progress, level: number, mistakes: number, now: Date): Progress {
  const st = starsFor(mistakes);
  const today = now.toDateString();
  const yesterday = new Date(now.getTime() - 864e5).toDateString();
  const k = String(level);
  let { streak, last } = p;
  if (last !== today) { streak = last === yesterday ? streak + 1 : 1; last = today; }
  return { ...p, xp: p.xp + xpFor(st), stars: { ...p.stars, [k]: Math.max(p.stars[k] ?? 0, st) }, streak, last };
}
export function resetProgress(p: Progress): Progress { return { ...DEFAULT, lang: p.lang, mute: p.mute, voice: p.voice }; }
