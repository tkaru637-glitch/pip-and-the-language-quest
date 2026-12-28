import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LessonPlayer } from "@/components/LessonPlayer";
import { AskPip } from "@/components/AskPip";
import { PipChat } from "@/components/PipChat";
import { LEVELS, UNITS, UNIT_SIZE } from "@/lib/content";
import { activeUnit, isUnlocked, setProgress, useProgress } from "@/lib/progress";
import { badSound } from "@/lib/speech";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Learn English — Anime Wonderlands" },
      { name: "description", content: "Game-style English levels with Hindi and Marathi help, stars, hearts and streaks, plus Pip the talking bird." },
      { property: "og:title", content: "Learn English — Anime Wonderlands" },
      { property: "og:description", content: "Game-style English levels with Hindi and Marathi help." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Learn,
});

const H = 118;

function Learn() {
  const p = useProgress();
  const [open, setOpen] = useState<{ k: number; n: number } | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const unit = sel ?? activeUnit(p, LEVELS.length, UNIT_SIZE);
  const first = unit * UNIT_SIZE;
  const shown = LEVELS.slice(first, first + UNIT_SIZE);
  const n = shown.length;
  const pts = shown.map((_, i) => [50 + Math.sin(i * 1.3) * 28, (n - 1 - i) * H + H / 2] as const);
  const path = pts.map((q, i) => `${i ? "L" : "M"}${q[0]} ${q[1]}`).join(" ");
  const cur = LEVELS.findIndex((_, i) => isUnlocked(p, i) && !((p.stars[String(i)] ?? 0) > 0));
  const start = (k: number) => { setSel(null); setOpen((o) => ({ k, n: (o?.n ?? 0) + 1 })); };

  return (
    <>
      <h1 className="title-gradient my-1 text-4xl leading-tight sm:text-5xl">Learn English</h1>
      <div className="my-2.5 flex flex-wrap gap-2">
        <span className="card-soft rounded-full px-3.5 py-1.5 font-black">⭐ {p.xp} XP</span>
        <span className="card-soft rounded-full px-3.5 py-1.5 font-black">🔥 {p.streak} day streak</span>
        <button type="button" className="card-soft cursor-pointer rounded-full px-3.5 py-1.5 font-black" aria-label="Switch explanation language"
          onClick={() => setProgress((s) => ({ ...s, lang: s.lang === "hi" ? "mr" : "hi" }))}>{p.lang === "hi" ? "हिन्दी" : "मराठी"} ⇄</button>
        <button type="button" className="card-soft cursor-pointer rounded-full px-3.5 py-1.5 font-black" aria-pressed={!p.mute}
          onClick={() => setProgress((s) => ({ ...s, mute: !s.mute }))}>{p.mute ? "🔇 Sound off" : "🔊 Sound on"}</button>
      </div>
      <div className="card-soft my-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div><h2 className="m-0 text-lg">21-Day English Power Challenge</h2><p className="mb-0 text-sm text-muted-foreground">Preview the daily topics. Your five practice levels stay available.</p></div>
        <Link to="/challenge" className="btn3d ghost">Explore the 21-day challenge</Link>
      </div>
      <PipChat />
      <AskPip />
      {UNITS.length > 1 && (
      <div className="my-3 flex flex-wrap gap-2" role="group" aria-label="Units">
        {UNITS.map((u, k) => {
          const open = isUnlocked(p, k * UNIT_SIZE);
          return (
            <button key={u} type="button" className="card-soft cursor-pointer rounded-full px-3.5 py-1.5 font-black" aria-pressed={k === unit} aria-disabled={!open}
              style={k === unit ? { outline: "3px solid var(--primary)" } : !open ? { opacity: 0.55 } : undefined}
              onClick={() => (open ? setSel(k) : badSound())}>{open ? "" : "🔒 "}Unit {k + 1}</button>
          );
        })}
      </div>
      )}
      <p className="text-muted-foreground">Unit {unit + 1}: {UNITS[unit]}. Pass a level to unlock the next one. Fewer mistakes earn more stars.{unit + 1 < UNITS.length ? ` Finish all ${UNIT_SIZE} levels to open Unit ${unit + 2}.` : ""}</p>
      <div className="relative mx-auto mt-20 max-w-md">
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-7xl drop-shadow-lg" aria-hidden="true">🏰</div>
        <div className="map-wrap relative rounded-[32px]" style={{ height: n * H }}>
          <svg viewBox={`0 0 100 ${n * H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d={path} fill="none" stroke="var(--border)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={path} fill="none" stroke="var(--secondary)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity=".6" />
          </svg>
          <ol className="m-0 list-none p-0">
            {shown.map((l, i) => {
              const g = first + i, u = isUnlocked(p, g), s = p.stars[String(g)] ?? 0;
              return (
                <li key={g} className="absolute w-32 -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${pts[i]![0]}%`, top: pts[i]![1] }}>
                  <button type="button" className={`lv ${!u ? "lock" : s ? "done" : ""} ${g === cur ? "cur" : ""}`}
                    aria-label={`Level ${g + 1}: ${l.n}${u ? `, ${s} of 3 stars` : " (locked)"}`} aria-disabled={!u}
                    onClick={() => (u ? start(g) : badSound())}>{u ? g + 1 : "🔒"}</button>
                  <div className="h-5 text-sm" aria-hidden="true">{"⭐".repeat(s)}{"☆".repeat(u ? 3 - s : 0)}</div>
                  <div className="mt-1 text-xs font-extrabold" style={{ color: "var(--map-text)" }}>{l.n}</div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">Hindi and Marathi explanations are drafts. Please review them with a native speaker before publishing.</p>
      {open && <LessonPlayer key={open.n} level={open.k} onClose={() => setOpen(null)} onStart={start} />}
    </>
  );
}
