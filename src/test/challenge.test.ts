import { describe, expect, it } from "vitest";
import { CHALLENGE_TOPICS, challengeDayStatus, checkChallengeAnswer, completeChallengeAttempt, newChallengeAttempt, submitChallengeAnswer, type ChallengeActivity, type ChallengeCompletion } from "@/lib/challenge";
const activities: ChallengeActivity[] = [
  { id: "practice", kind: "arrange", prompt: "Build", answers: ["My name is Riya"], hint: "My name is", checkpoint: false },
  { id: "check", kind: "speak", prompt: "Say", answers: ["I am a learner"], hint: "I am", checkpoint: true },
];
const first: ChallengeCompletion = { firstCompletedAt: "2026-12-28T16:30:00Z", bestStars: 3, xp: 25 };
describe("challenge mastery", () => {
  it("keeps exact approved topic order", () => {
    expect(CHALLENGE_TOPICS).toEqual(["Greetings", "Introducing myself", "My family", "Colours", "Numbers 1 to 20", "Days and months", "Week 1 review", "Food I like", "Fruits and vegetables", "Animals", "My body", "Clothes", "At school", "Week 2 review", "My home", "Weather", "My daily routine", "Places in town", "Hobbies and games", "Asking questions", "Final speaking test"]);
  });
  it("accepts formatting and contractions but requires meaningful words in order", () => {
    expect(checkChallengeAnswer("I'm a learner!", ["I am a learner"])).toBe(true);
    expect(checkChallengeAnswer("  MY name is Riya. ", ["My name is Riya"])).toBe(true);
    expect(checkChallengeAnswer("Riya is my name", ["My name is Riya"])).toBe(false);
    expect(checkChallengeAnswer("My name", ["My name is Riya"])).toBe(false);
    expect(checkChallengeAnswer("", [""])).toBe(false);
  });
  it("does not complete after repeated wrong answers or a missing checkpoint", () => {
    let attempt = newChallengeAttempt();
    for (let i = 0; i < 5; i++) attempt = submitChallengeAnswer(attempt, activities[0]!, "wrong");
    expect(attempt.hearts).toBe(0);
    expect(submitChallengeAnswer(attempt, activities[0]!, "My name is Riya")).toEqual(attempt);
    expect(() => completeChallengeAttempt(attempt, activities, new Date())).toThrow();
    attempt = submitChallengeAnswer(newChallengeAttempt(), activities[0]!, "My name is Riya");
    expect(() => completeChallengeAttempt(attempt, activities, new Date())).toThrow();
  });
  it("requires corrected answers and gives the specified stars and XP", () => {
    for (const [mistakes, stars, xp] of [[0, 3, 25], [1, 2, 20], [2, 2, 20], [3, 1, 15]] as const) {
      let attempt = newChallengeAttempt();
      for (let i = 0; i < mistakes; i++) attempt = submitChallengeAnswer(attempt, activities[0]!, "wrong");
      for (const item of activities) attempt = submitChallengeAnswer(attempt, item, item.answers[0]!);
      expect(completeChallengeAttempt(attempt, activities, new Date()).bestStars).toBe(stars);
      expect(completeChallengeAttempt(attempt, activities, new Date()).xp).toBe(xp);
    }
  });
  it("preserves first completion and XP when replay improves stars", () => {
    let attempt = newChallengeAttempt();
    for (const item of activities) attempt = submitChallengeAnswer(attempt, item, item.answers[0]!);
    const previous = { ...first, bestStars: 1, xp: 15 };
    expect(completeChallengeAttempt(attempt, activities, new Date("2027-01-01"), previous)).toEqual({ ...previous, bestStars: 3 });
    expect(submitChallengeAnswer(attempt, activities[0]!, "wrong")).toEqual(attempt);
  });
});
describe("calendar-day unlocking", () => {
  it("requires both previous completion and next local date", () => {
    expect(challengeDayStatus(2, {}, new Date("2027-01-01"), "Asia/Kolkata").state).toBe("locked");
    expect(challengeDayStatus(2, { "1": first }, new Date("2026-12-28T18:29:59Z"), "Asia/Kolkata")).toEqual({ state: "waiting", opensOn: "2026-12-29" });
    expect(challengeDayStatus(2, { "1": first }, new Date("2026-12-28T18:30:00Z"), "Asia/Kolkata").state).toBe("ready");
  });
  it("handles year boundaries and missed days without skipping", () => {
    const end = { ...first, firstCompletedAt: "2026-12-31T23:59:00Z" };
    expect(challengeDayStatus(2, { "1": end }, new Date("2027-01-01T00:00:00Z"), "UTC").state).toBe("ready");
    expect(challengeDayStatus(3, { "1": end }, new Date("2027-02-01"), "UTC").state).toBe("locked");
    expect(challengeDayStatus(3, { "2": end }, new Date("2027-02-01"), "UTC").state).toBe("locked");
  });
  it("uses the saved timezone across daylight saving and devices", () => {
    const beforeDst = { ...first, firstCompletedAt: "2026-03-08T04:30:00Z" };
    expect(challengeDayStatus(2, { "1": beforeDst }, new Date("2026-03-08T05:00:00Z"), "America/New_York").state).toBe("ready");
    const afterDst = { ...first, firstCompletedAt: "2026-03-08T07:30:00Z" };
    expect(challengeDayStatus(2, { "1": afterDst }, new Date("2026-03-09T03:59:00Z"), "America/New_York").state).toBe("waiting");
    expect(challengeDayStatus(2, { "1": afterDst }, new Date("2026-03-09T04:00:00Z"), "America/New_York").state).toBe("ready");
  });
  it("unlocks all 21 days one at a time and keeps completed days available", () => {
    const completed: Record<string, ChallengeCompletion> = {};
    for (let day = 1; day <= 21; day++) {
      const now = new Date(Date.UTC(2026, 0, day, 22));
      expect(challengeDayStatus(day, completed, now, "UTC").state).toBe("ready");
      if (day < 21) expect(challengeDayStatus(day + 1, completed, now, "UTC").state).toBe("locked");
      completed[String(day)] = { ...first, firstCompletedAt: now.toISOString() };
      expect(challengeDayStatus(day, completed, now, "UTC").state).toBe("complete");
      if (day < 21) expect(challengeDayStatus(day + 1, completed, now, "UTC").state).toBe("waiting");
    }
    expect(challengeDayStatus(22, completed, new Date(), "UTC").state).toBe("locked");
  });
});
