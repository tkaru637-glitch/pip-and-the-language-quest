import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useProgress } from "@/lib/progress";
import { listen, say, stopSpeech } from "@/lib/speech";
import { checkEnglish } from "@/lib/tutor.functions";

/** AI helper: the learner types or says a sentence and Pip checks and corrects it. */
export function AskPip() {
  const p = useProgress();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [listening, setListening] = useState(false);
  const ask = useServerFn(checkEnglish);
  const m = useMutation({
    mutationFn: (t: string) => ask({ data: { mode: "free", text: t, lang: p.lang } }),
    onSuccess: (r) => {
      if ("error" in r) return;
      say(r.ok ? r.tip : `${r.corrected}. ${r.tip}`, "en-IN", () => say(r.tipLocal, p.lang === "hi" ? "hi-IN" : "mr-IN"));
    },
  });
  const r = m.data;
  const send = (t: string) => { const v = t.trim().slice(0, 300); if (!v || m.isPending) return; stopSpeech(); setNote(""); setText(v); m.mutate(v); };
  const talk = () => {
    setListening(true); setNote("Listening… speak now.");
    listen((t) => { setListening(false); send(t); }, () => { setListening(false); setNote("I can’t hear you here. Type your sentence and tap Check."); });
  };

  return (
    <section className="card-soft my-3 p-3.5" aria-label="Ask Pip, the AI helper">
      <h2 className="m-0 text-xl">🤖 Ask Pip — AI helper</h2>
      <p className="mb-2.5 mt-1 text-sm text-muted-foreground">Type or say any English sentence. Pip checks it, corrects it and explains in {p.lang === "hi" ? "Hindi" : "Marathi"}.</p>
      <form className="flex flex-wrap gap-2.5" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300}
          placeholder="e.g. She go to school" aria-label="Sentence for Pip to check"
          className="min-w-36 flex-1 rounded-2xl border-2 border-input bg-card p-3 text-foreground" />
        <button type="submit" className="btn3d" disabled={!text.trim() || m.isPending}>{m.isPending ? "Checking…" : "Check"}</button>
        <button type="button" className="btn3d alt" disabled={listening || m.isPending} onClick={talk}>{listening ? "🎤 Listening…" : "🎤 Speak"}</button>
      </form>
      <div aria-live="polite" className="mt-2.5">
        {note && <p className="m-0 text-sm text-muted-foreground">{note}</p>}
        {m.isPending && <p className="m-0 font-bold">Pip is checking…</p>}
        {m.isError && <p className="m-0 font-bold" style={{ color: "var(--destructive)" }}>Pip could not check that just now. Please try again.</p>}
        {r && !m.isPending && ("error" in r
          ? <p className="m-0 font-bold" style={{ color: "var(--destructive)" }}>{r.error}</p>
          : (
            <div className="rounded-2xl p-3.5" data-testid="ask-pip-result"
              style={{ background: `color-mix(in oklab, ${r.ok ? "var(--success)" : "var(--gold)"} 15%, var(--card))` }}>
              <p className="m-0 font-black">{r.ok ? "✅ Correct!" : "✏️ Say it like this:"}</p>
              <p className="my-1 text-xl font-black">{r.corrected}{" "}
                <button type="button" className="wordchip ml-1" style={{ padding: "4px 8px" }} aria-label="Hear the correct sentence" onClick={() => say(r.corrected)}>🔊</button>
              </p>
              <p className="m-0">{r.tip}</p>
              <p className="m-0 mt-1 font-semibold">{r.tipLocal}</p>
            </div>
          ))}
      </div>
    </section>
  );
}
