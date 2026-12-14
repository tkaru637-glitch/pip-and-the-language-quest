import { useEffect, useRef, useState } from "react";
import { Pip } from "./Pip";
import { getProgress, setProgress, useProgress } from "@/lib/progress";
import { listen, normWords, say, soundsLike, stopSpeech } from "@/lib/speech";

const nm = () => getProgress().name ?? "friend";
type Step = [() => string, (t: string) => string];
const STEPS: Step[] = [
  [() => "Hello! I’m Pip. What is your name?", (t) => {
    const name = t.replace(/^(my name is|i am|i’m|i'm|this is)\s+/i, "").trim().split(" ")[0] || "friend";
    setProgress((p) => ({ ...p, name }));
    return `Nice to meet you, ${name}!`;
  }],
  [() => `How are you today, ${nm()}?`, (t) => /sad|bad|tired|not/i.test(t) ? "Oh no. Let’s learn something fun to feel better!" : "That’s wonderful! I am fine too, thank you."],
  [() => "Can you say: Good morning?", (t) => soundsLike(t, "good morning") ? "Perfect! Your English sounds great." : "Nice try! It is: Good morning."],
  [() => "What is your favourite colour?", (t) => `${normWords(t).join(" ") || "That"} is a lovely colour! Now let’s play a level together.`],
];

export function PipChat() {
  const p = useProgress();
  const [msg, setMsg] = useState("");
  const [text, setText] = useState("");
  const step = useRef(0);
  const asked = useRef(false);

  useEffect(() => {
    const g = getProgress();
    step.current = g.name ? 1 : 0;
    setMsg(g.name ? `Welcome back, ${g.name}! ${STEPS[1]![0]()}` : STEPS[0]![0]());
    return () => stopSpeech();
  }, []);

  const pipSay = (t: string, cb?: () => void) => { setMsg(t); say(t, "en-IN", cb); };
  const handle = (t: string) => {
    const reply = STEPS[step.current]![1](t);
    step.current = step.current + 1 >= STEPS.length ? 1 : step.current + 1;
    asked.current = true;
    const next = STEPS[step.current]![0];
    if (!getProgress().voice) { setMsg(`${reply} ${next()}`); return; }
    pipSay(reply, () => pipSay(next()));
  };
  const cantHear = () => setMsg("I can’t hear you here. Type your answer below and tap Send.");
  const talk = () => {
    const go = () => { setMsg("Listening… speak now."); listen(handle, cantHear); };
    if (!asked.current) { asked.current = true; pipSay(STEPS[step.current]![0](), go); } else go();
  };
  const send = () => { const t = text.trim(); if (t) { setText(""); handle(t); } };

  return (
    <section className="card-soft my-3 p-3.5" aria-label="Chat with Pip">
      <div className="flex items-end gap-2.5">
        <Pip onClick={() => say(msg)} label="Hear Pip again" />
        <p className="bubble m-0 flex-1" aria-live="polite">{msg}</p>
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <button type="button" className="btn3d alt" onClick={talk}>🎤 Talk to Pip</button>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }}
          placeholder="Or type here" aria-label="Type your answer to Pip"
          className="min-w-36 flex-1 rounded-2xl border-2 border-input bg-card p-3 text-foreground" />
        <button type="button" className="btn3d ghost" onClick={send}>Send</button>
        <button type="button" className="btn3d ghost" aria-pressed={p.voice}
          onClick={() => { stopSpeech(); setProgress((s) => ({ ...s, voice: !s.voice })); }}>
          {p.voice ? "🔊 Voice on" : "🔇 Voice off"}
        </button>
      </div>
    </section>
  );
}
