/** The approved topic sequence. Lesson scripts remain outside the app until owner review. */
export const CHALLENGE_TOPICS = [
  "Greetings", "Introducing myself", "My family", "Colours", "Numbers 1 to 20",
  "Days and months", "Week 1 review", "Food I like", "Fruits and vegetables", "Animals",
  "My body", "Clothes", "At school", "Week 2 review", "My home", "Weather",
  "My daily routine", "Places in town", "Hobbies and games", "Asking questions", "Final speaking test",
] as const;

export type ChallengeActivity = {
  id: string;
  kind: "choice" | "arrange" | "listen" | "type" | "speak";
  prompt: string;
  answers: readonly string[];
  hint: string;
  checkpoint: boolean;
};
export type ChallengeAttempt = { correctIds: string[]; mistakes: number; hearts: number };
export const newChallengeAttempt = (): ChallengeAttempt => ({ correctIds: [], mistakes: 0, hearts: 5 });

export function normalizeChallengeAnswer(value: string): string {
  return value.toLowerCase().replace(/[’‘]/g, "'")
    .replace(/\bi'm\b/g, "i am").replace(/\bit's\b/g, "it is")
    .replace(/\bdon't\b/g, "do not").replace(/\bcan't\b/g, "cannot")
    .replace(/\bmy name's\b/g, "my name is")
    .replace(/[.,!?;:"']/g, "").replace(/\s+/g, " ").trim();
}
export function checkChallengeAnswer(answer: string, accepted: readonly string[]): boolean {
  const normalized = normalizeChallengeAnswer(answer);
  return normalized.length > 0 && accepted.some((key) => normalized === normalizeChallengeAnswer(key));
}
/** Microphone errors never enter this function: only learner-confirmed answers count. */
export function submitChallengeAnswer(attempt: ChallengeAttempt, activity: ChallengeActivity, answer: string): ChallengeAttempt {
  if (attempt.hearts <= 0 || attempt.correctIds.includes(activity.id)) return attempt;
  if (checkChallengeAnswer(answer, activity.answers)) return { ...attempt, correctIds: [...attempt.correctIds, activity.id] };
  return { ...attempt, mistakes: attempt.mistakes + 1, hearts: attempt.hearts - 1 };
}
export function challengeMastered(attempt: ChallengeAttempt, required: readonly ChallengeActivity[]): boolean {
  return required.length > 0 && required.some((item) => item.checkpoint) && required.every((item) => attempt.correctIds.includes(item.id));
}
export type ChallengeCompletion = { firstCompletedAt: string; bestStars: number; xp: number };
export function completeChallengeAttempt(attempt: ChallengeAttempt, required: readonly ChallengeActivity[], now: Date, previous?: ChallengeCompletion): ChallengeCompletion {
  if (!challengeMastered(attempt, required)) throw new Error("Complete every required activity and checkpoint first.");
  const stars = attempt.mistakes === 0 ? 3 : attempt.mistakes <= 2 ? 2 : 1;
  return { firstCompletedAt: previous?.firstCompletedAt ?? now.toISOString(), bestStars: Math.max(previous?.bestStars ?? 0, stars), xp: previous?.xp ?? 10 + 5 * stars };
}
export function challengeDate(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function nextChallengeDate(completedAt: string, timeZone: string): string {
  const date = new Date(`${challengeDate(new Date(completedAt), timeZone)}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}
export type ChallengeDayStatus = { state: "ready" | "complete" | "waiting" | "locked"; opensOn?: string };
/** Production callers must supply server time and persisted, server-verified completion records. */
export function challengeDayStatus(day: number, completed: Readonly<Record<string, ChallengeCompletion>>, now: Date, timeZone: string): ChallengeDayStatus {
  if (!Number.isInteger(day) || day < 1 || day > 21) return { state: "locked" };
  if (completed[String(day)]) return { state: "complete" };
  if (day === 1) return { state: "ready" };
  // All prerequisites must exist; a malformed record cannot skip days.
  for (let earlier = 1; earlier < day; earlier++) if (!completed[String(earlier)]) return { state: "locked" };
  const previous = completed[String(day - 1)];
  if (!previous) return { state: "locked" };
  const opensOn = nextChallengeDate(previous.firstCompletedAt, timeZone);
  return challengeDate(now, timeZone) >= opensOn ? { state: "ready" } : { state: "waiting", opensOn };
}
