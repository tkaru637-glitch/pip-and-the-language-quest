import { useEffect, useMemo, useRef, useState } from "react";
import { PipSvg } from "./Pip";
import { LEVELS, shuffle, type Question } from "@/lib/content";
import { applyWin, getProgress, setProgress, starsFor, useProgress, xpFor } from "@/lib/progress";
import { useServerFn } from "@tanstack/react-start";
import { badSound, beep, goodSound, listen, say, soundsLike, stopSpeech } from "@/lib/speech";
import { checkEnglish } from "@/lib/tutor.functions";

type Item = Question & { retry?: boolean; opts?: { t: string; ok: boolean }[]; bank?: { w: string; j: number }[] };
const prep = (q: Question, retry = false): Item => ({
  ...q, retry,
  ...(q.t === "mc" ? { opts: shuffle(q.o.map((t, j) => ({ t, ok: j === 0 }))) } : {}),
  ...(q.t !== "mc" ? { bank: shuffle(q.s.split(" ").map((w, j) => ({ w, j }))) } : {}),
});
const PRAISE = ["Great job!", "Wonderful!", "You’re a star!", "Perfect!", "Super!"];

export function LessonPlayer({ level, onClose, onStart }: { level: number; onClose: () => void; onStart: (k: number) => void }) {
  const p = useProgress();
  const [queue, setQueue] = useState<Item[]>(() => LEVELS[level]!.q.map((q) => prep(q)));
  const [i, setI] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [miss, setMiss] = useState(0);
  const [picked, setPicked] = useState<{ w: string; j: number }[]>([]);
  const [answer, setAnswer] = useState<{ ok: boolean; ans: string; chosen?: number; said?: string } | null>(null);
  const [why, setWhy] = useState<{ busy: boolean; tip?: string; tipLocal?: string }>({ busy: false });
  const ask = useServerFn(checkEnglish);
  const [bubble, setBubble] = useState("");
  const [phase, setPhase] = useState<"play" | "win" | "lose">("play");
  const [result, setResult] = useState({ stars: 0, gain: 0 });
  const [listening, setListening] = useState(false);
  const turn = useRef(0); // bumps on every new question so late mic results are ignored
  const ref = useRef<HTMLDivElement>(null);
  const c = queue[i];

  useEffect(() => { ref.current?.focus(); document.body.style.overflow = "hidden"; return () => { turn.current++; document.body.style.overflow = ""; stopSpeech(); }; }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);

  const prompt = useMemo(() => {
    if (!c) return { show: "", speak: "" };
    if (c.t === "mc") return { show: c.q.replace("___", "blank"), speak: c.q.replace("___", "blank") };
    if (c.t === "sp") return { show: `Say it after me: “${c.s}”`, speak: `Say it after me. ${c.s}` };
    return { show: "Tap the words in the right order.", speak: "Put the words in order to make a sentence." };
  }, [c]);

  useEffect(() => {
    turn.current++; setListening(false);
    if (phase !== "play" || !c) return;
    setBubble(prompt.show); setPicked([]); setAnswer(null); setWhy({ busy: false }); say(prompt.speak);
  }, [i, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const win = () => {
    const st = starsFor(miss);
    setProgress((s) => applyWin(s, level, miss, new Date()));
    setResult({ stars: st, gain: xpFor(st) });
    setPhase("win");
    setTimeout(() => { goodSound(); setTimeout(() => beep(1040, 0.2), 200); }, 50);
    const n = getProgress().name;
    say(`Fantastic${n ? `, ${n}` : ""}! You earned ${st} star${st > 1 ? "s" : ""}.`);
  };

  useEffect(() => { if (phase === "play" && !c) win(); }, [c, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const reply = (ok: boolean, ans: string, chosen?: number, said?: string) => {
    if (!c || answer) return;
    const ex = p.lang === "hi" ? c.hi : c.mr;
    if (ok) goodSound();
    else {
      badSound(); setHearts((h) => h - 1); setMiss((m) => m + 1);
      if (!c.retry) setQueue((q) => [...q, prep(c, true)]);
    }
    setAnswer({ ok, ans, ...(chosen === undefined ? {} : { chosen }), ...(said === undefined ? {} : { said }) });
    const n = p.name ? `, ${p.name}` : "";
    const m = ok ? `${PRAISE[Math.floor(Math.random() * PRAISE.length)]}${n}` : `Good try${n}. The answer is ${ans}.`;
    setBubble(m);
    say(m, "en-IN", () => say(ex, p.lang === "hi" ? "hi-IN" : "mr-IN"));
  };
  /** Speaking: if the simple check fails, Pip's AI helper double-checks what the mic heard before a heart is lost. */
  const heard = async (t: string, target: string, my: number) => {
    if (soundsLike(t, target)) { setListening(false); reply(true, target); return; }
    setBubble(`I heard: “${t}”. Let me check…`);
    let ok = false;
    try { const r = await ask({ data: { mode: "speak", text: t.slice(0, 300), target, lang: p.lang } }); ok = !("error" in r) && r.ok; } catch { /* keep the simple result */ }
    if (my !== turn.current) return;
    setListening(false); reply(ok, target, undefined, t);
  };
  const explain = async () => {
    if (!c || !answer || why.busy) return;
    const my = turn.current;
    setWhy({ busy: true });
    const question = c.t === "mc" ? c.q : c.t === "ar" ? "Put the words in the right order to make a sentence." : `Say aloud: ${c.s}`;
    const text = (answer.said ?? (c.t === "mc" ? c.opts?.[answer.chosen ?? -1]?.t : picked.map((x) => x.w).join(" ")) ?? "").slice(0, 300) || "(no answer)";
    let tip = "Pip could not explain that just now. Please try again.", tipLocal = "";
    try {
      const r = await ask({ data: { mode: c.t === "sp" ? "speak" : "explain", text, target: answer.ans, question, lang: p.lang } });
      if ("error" in r) tip = r.error; else { tip = r.tip; tipLocal = r.tipLocal; }
    } catch { /* keep the fallback message */ }
    if (my !== turn.current) return;
    setWhy({ busy: false, tip, tipLocal });
    say(tip, "en-IN", () => { if (tipLocal) say(tipLocal, p.lang === "hi" ? "hi-IN" : "mr-IN"); });
  };
  const out = answer && !answer.ok && hearts <= 0;
  const next = () => {
    if (out) { setPhase("lose"); say("Oh no. Let’s try again, you can do it!"); return; }
    setI((x) => x + 1);
  };

  const restart = (k: number) => { stopSpeech(); onStart(k); };

  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Level ${level + 1}: ${LEVELS[level]!.n}`}
      className="fixed inset-0 z-30 flex flex-col overflow-auto bg-background px-4 py-3 outline-none">
      {phase === "play" && c && (
        <>
          <div className="mx-auto flex w-full max-w-xl items-center gap-3">
            <button type="button" className="wordchip" onClick={onClose} aria-label="Close lesson">✕</button>
            <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i} aria-label="Lesson progress">
              <i className="block h-full transition-[width]" style={{ width: `${(i / queue.length) * 100}%`, background: "var(--success)" }} />
            </div>
            <button type="button" className="wordchip" aria-label={p.voice ? "Turn Pip’s voice off" : "Turn Pip’s voice on"}
              onClick={() => { stopSpeech(); setProgress((s) => ({ ...s, voice: !s.voice })); }}>{p.voice ? "🗣️" : "🤫"}</button>
            <b aria-label={`${hearts} hearts left`}>❤️ {hearts}</b>
          </div>
          <div className="mx-auto mt-3.5 flex w-full max-w-xl items-end gap-2.5">
            <div className={`w-16 shrink-0`}><PipSvg /></div>
            <p className="bubble m-0 flex-1" aria-live="polite">
              {bubble} <button type="button" className="wordchip ml-1" style={{ padding: "4px 8px" }} aria-label="Hear again" onClick={() => say(prompt.speak)}>🔊</button>
            </p>
          </div>
          <div className="mx-auto my-5 w-full max-w-xl flex-1">
            {c.t === "mc" && (
              <>
                <h2 className="mb-3 text-2xl">{c.q}</h2>
                {c.opts!.map((o, j) => (
                  <button key={j} type="button" disabled={!!answer}
                    className={`opt ${answer && o.ok ? "ok" : ""} ${answer && answer.chosen === j && !o.ok ? "no" : ""}`}
                    onClick={() => reply(o.ok, c.opts!.find((x) => x.ok)!.t, j)}>{o.t}</button>
                ))}
              </>
            )}
            {c.t === "ar" && (
              <>
                <h2 className="mb-3 text-2xl">Arrange the words</h2>
                <div className="flex min-h-16 flex-wrap gap-2 border-b-2 border-dashed border-border py-2" aria-label="Your sentence">
                  {picked.map((x) => (
                    <button key={x.j} type="button" className="wordchip" disabled={!!answer} onClick={() => setPicked((a) => a.filter((y) => y.j !== x.j))}>{x.w}</button>
                  ))}
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2" aria-label="Word bank">
                  {c.bank!.map((x) => picked.some((y) => y.j === x.j)
                    ? <span key={x.j} className="wordchip opacity-25" aria-hidden="true">{x.w}</span>
                    : <button key={x.j} type="button" className="wordchip" disabled={!!answer} onClick={() => setPicked((a) => [...a, x])}>{x.w}</button>)}
                </div>
                <div className="mt-3.5"><button type="button" className="btn3d" disabled={!picked.length || !!answer}
                  onClick={() => reply(picked.map((x) => x.w).join(" ") === c.s, c.s)}>Check</button></div>
              </>
            )}
            {c.t === "sp" && (
              <>
                <h2 className="mb-3 text-2xl">Say it out loud</h2>
                <div className="card-soft p-4 text-center text-2xl font-black">{c.s}</div>
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  <button type="button" className="btn3d alt" disabled={!!answer || listening}
                    onClick={() => {
                      const my = turn.current;
                      setListening(true); setBubble("Listening… speak now.");
                      listen(
                        (t) => { if (my !== turn.current) return; void heard(t, c.s, my); },
                        () => { if (my !== turn.current) return; setListening(false); setBubble("I didn’t hear you. Tap the mic to try again, or “Can’t speak now” to continue."); },
                      );
                    }}>{listening ? "🎤 Listening…" : "🎤 Tap and speak"}</button>
                  <button type="button" className="btn3d ghost" disabled={!!answer} onClick={() => setI((x) => x + 1)}>Can’t speak now</button>
                </div>
              </>
            )}
          </div>
          {answer && (
            <div className="mx-auto w-full max-w-xl">
              <div className="rounded-2xl p-3.5 font-bold" role="status"
                style={{ color: answer.ok ? "var(--success)" : "var(--destructive)", background: `color-mix(in oklab, ${answer.ok ? "var(--success)" : "var(--destructive)"} 15%, var(--card))` }}>
                {answer.ok ? "Great job!" : `Correct answer: ${answer.ans}`}
                {!answer.ok && answer.said && <span className="mt-1 block font-semibold text-foreground">Pip heard: “{answer.said}”</span>}
                <span className="mt-1 block font-semibold text-foreground">{p.lang === "hi" ? c.hi : c.mr}</span>
                {why.tip && <span className="mt-2 block font-semibold text-foreground" data-testid="why-tip">🤖 {why.tip}{why.tipLocal && <span className="mt-1 block">{why.tipLocal}</span>}</span>}
              </div>
              <div className="my-3 flex flex-wrap gap-2.5">
                <button type="button" className="btn3d" autoFocus onClick={next}>{out ? "See result" : "Continue"}</button>
                {!answer.ok && !why.tip && <button type="button" className="btn3d ghost" disabled={why.busy} onClick={() => void explain()}>{why.busy ? "Pip is thinking…" : "🤖 Ask Pip why"}</button>}
              </div>
            </div>
          )}
        </>
      )}
      {phase === "win" && (
        <div className="m-auto max-w-md text-center">
          <div className="mx-auto w-28"><PipSvg /></div>
          <h2 className="title-gradient text-3xl">Level {level + 1} complete!</h2>
          <div className="text-5xl" aria-label={`${result.stars} of 3 stars`}>
            {[0, 1, 2].map((k) => k < result.stars ? <span key={k} className="pop" style={{ animationDelay: `${k * 0.25}s` }}>⭐</span> : <span key={k}>☆</span>)}
          </div>
          <p className="text-muted-foreground">+{result.gain} XP · {miss} mistake{miss === 1 ? "" : "s"}</p>
          <div className="mt-3.5 flex flex-wrap justify-center gap-2.5">
            {level + 1 < LEVELS.length && <button type="button" className="btn3d" autoFocus onClick={() => restart(level + 1)}>Next level</button>}
            <button type="button" className="btn3d ghost" onClick={onClose}>Back to map</button>
          </div>
        </div>
      )}
      {phase === "lose" && (
        <div className="m-auto max-w-md text-center">
          <div className="mx-auto w-28"><PipSvg /></div>
          <h2 className="text-3xl">Out of hearts</h2>
          <p className="text-muted-foreground">Don’t worry. Try the level again and you will do better.</p>
          <div className="mt-3.5 flex flex-wrap justify-center gap-2.5">
            <button type="button" className="btn3d" autoFocus onClick={() => restart(level)}>Try again</button>
            <button type="button" className="btn3d ghost" onClick={onClose}>Back to map</button>
          </div>
        </div>
      )}
    </div>
  );
}
