import { getProgress } from "./progress";

let tok = 0;
const talkers = new Set<(on: boolean) => void>();
export function onTalking(fn: (on: boolean) => void) { talkers.add(fn); return () => { talkers.delete(fn); }; }
const talk = (on: boolean) => talkers.forEach((f) => f(on));

export function stopSpeech() { tok++; talk(false); if (typeof window !== "undefined") window.speechSynthesis?.cancel(); }

export function say(text: string, lang = "en-IN", cb?: () => void) {
  const my = ++tok; let done = false;
  const end = () => { if (done) return; done = true; if (my === tok) { talk(false); cb?.(); } };
  const ts = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (!getProgress().voice || !ts) { end(); return; }
  ts.cancel();
  const L = lang.toLowerCase(); const vs = ts.getVoices();
  const v = vs.find((x) => x.lang.replace("_", "-").toLowerCase() === L) ?? vs.find((x) => x.lang.toLowerCase().startsWith(L.slice(0, 2)));
  if (!v && lang !== "en-IN") { end(); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; if (v) u.voice = v; u.rate = 0.9; u.pitch = 1.3;
  u.onstart = () => talk(true); u.onend = end; u.onerror = end;
  ts.speak(u);
}

type SR = { lang: string; onend: () => void; stop: () => void; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onerror: (e: { error: string }) => void; start: () => void };
export function canListen() {
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]);
}
export function listen(ok: (t: string) => void, no: (e: string) => void) {
  const w = window as unknown as Record<string, (new () => SR) | undefined>;
  const C = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
  if (!C) { no("none"); return; }
  let settled = false;
  const finish = (fn: () => void) => { if (settled) return; settled = true; clearTimeout(timer); fn(); };
  // Some browsers end recognition with no result and no error; never leave the learner waiting.
  const timer = setTimeout(() => finish(() => no("timeout")), 8000);
  try {
    window.speechSynthesis?.cancel();
    const r = new C();
    r.lang = "en-IN";
    r.onresult = (e) => finish(() => ok(e.results[0][0].transcript));
    r.onerror = (e) => finish(() => no(e.error));
    r.onend = () => finish(() => no("nomatch"));
    r.start();
  } catch { finish(() => no("err")); }
}

const words = (s: string) => s.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).filter(Boolean);
/** True when at least 70% of the target's words were heard. */
export function soundsLike(heard: string, target: string) {
  const x = words(heard), y = words(target);
  return y.length > 0 && y.filter((w) => x.includes(w)).length / y.length >= 0.7;
}
export const normWords = words;

let ac: AudioContext | undefined;
export function beep(f: number, d = 0.12, type: OscillatorType = "sine") {
  if (getProgress().mute) return;
  try {
    ac ??= new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  } catch { /* ignore */ }
}
export const goodSound = () => { beep(660); setTimeout(() => beep(880), 110); };
export const badSound = () => beep(200, 0.25, "square");
