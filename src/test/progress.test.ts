import { describe, expect, it } from "vitest";
import { applyWin, isUnlocked, resetProgress, starsFor, type Progress } from "@/lib/progress";
import { soundsLike } from "@/lib/speech";

const base: Progress = { xp: 0, streak: 0, last: "", stars: {}, lang: "hi", mute: false, voice: true };

describe("progress rules", () => {
  it("fewer mistakes earn more stars", () => {
    expect([starsFor(0), starsFor(1), starsFor(2), starsFor(3)]).toEqual([3, 2, 2, 1]);
  });
  it("passing a level unlocks the next one", () => {
    expect(isUnlocked(base, 1)).toBe(false);
    expect(isUnlocked(applyWin(base, 0, 0, new Date()), 1)).toBe(true);
  });
  it("XP adds up and best stars are kept", () => {
    const d = new Date(2026, 0, 2);
    const p = applyWin(applyWin(base, 0, 0, d), 0, 5, d);
    expect(p.xp).toBe(25 + 15);
    expect(p.stars["0"]).toBe(3);
  });
  it("streak grows on consecutive days and restarts after a gap", () => {
    const a = applyWin(base, 0, 0, new Date(2026, 0, 1));
    const b = applyWin(a, 1, 0, new Date(2026, 0, 2));
    expect(b.streak).toBe(2);
    expect(applyWin(b, 1, 0, new Date(2026, 0, 2)).streak).toBe(2);
    expect(applyWin(b, 2, 0, new Date(2026, 0, 5)).streak).toBe(1);
  });
  it("reset clears progress but keeps settings", () => {
    const p = resetProgress({ ...applyWin(base, 0, 0, new Date()), lang: "mr" });
    expect(p.xp).toBe(0); expect(p.stars).toEqual({}); expect(p.lang).toBe("mr");
  });
  it("spoken answer counts when most words match", () => {
    expect(soundsLike("good morning", "Good morning")).toBe(true);
    expect(soundsLike("hello", "Thank you very much")).toBe(false);
  });
});
