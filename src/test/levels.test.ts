import { describe, expect, it } from "vitest";
import { LEVELS } from "@/lib/content";
import { applyWin, isUnlocked, type Progress } from "@/lib/progress";
import { soundsLike } from "@/lib/speech";

const base: Progress = { xp: 0, streak: 0, last: "", stars: {}, lang: "hi", mute: false, voice: true };

describe("level answer keys", () => {
  it("there are 5 levels with questions", () => {
    expect(LEVELS).toHaveLength(5);
    for (const l of LEVELS) expect(l.q.length).toBeGreaterThan(0);
  });
  it("every multiple-choice question has one unique correct option (option 0)", () => {
    for (const l of LEVELS) for (const q of l.q) if (q.t === "mc") {
      expect(q.o.length).toBeGreaterThanOrEqual(2);
      expect(new Set(q.o).size).toBe(q.o.length);
      expect(q.o[0]?.trim()).toBeTruthy();
    }
  });
  it("every arrange sentence can be rebuilt exactly from its word bank", () => {
    for (const l of LEVELS) for (const q of l.q) if (q.t === "ar") {
      const bank = q.s.split(" ");
      expect(bank.join(" ")).toBe(q.s);
      expect(bank.every(Boolean)).toBe(true);
    }
  });
  it("every speaking sentence accepts itself and rejects an unrelated phrase", () => {
    for (const l of LEVELS) for (const q of l.q) if (q.t === "sp") {
      expect(soundsLike(q.s, q.s)).toBe(true);
      expect(soundsLike(q.s.toLowerCase() + ".", q.s)).toBe(true);
      expect(soundsLike("banana table", q.s)).toBe(false);
    }
  });
  it("speaking accepts what speech engines typically write", () => {
    expect(soundsLike("I'm from India", "I am from India")).toBe(true);
    expect(soundsLike("My name's Ria", "My name is Riya")).toBe(true);
    expect(soundsLike("thank you very much!", "Thank you very much")).toBe(true);
    expect(soundsLike("nice to meet you", "Nice to meet you")).toBe(true);
    expect(soundsLike("good night", "Good morning")).toBe(false);
  });
});

describe("unlock chain", () => {
  it("passing levels 1–4 in order unlocks levels 2–5 one by one", () => {
    let p = base;
    for (let k = 0; k < LEVELS.length; k++) {
      expect(isUnlocked(p, k)).toBe(true);
      if (k + 1 < LEVELS.length) expect(isUnlocked(p, k + 1)).toBe(false);
      p = applyWin(p, k, 5, new Date(2026, 0, 1)); // even many mistakes still pass with 1 star
    }
    expect(Object.keys(p.stars)).toEqual(["0", "1", "2", "3", "4"]);
  });
});
