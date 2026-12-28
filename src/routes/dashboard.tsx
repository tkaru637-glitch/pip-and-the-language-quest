import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LEVELS } from "@/lib/content";
import { resetProgress, setProgress, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard — Anime Wonderlands" },
      { name: "description", content: "Your XP, day streak, levels passed and stars collected." },
      { property: "og:title", content: "My Dashboard — Anime Wonderlands" },
      { property: "og:description", content: "Your XP, day streak, levels passed and stars collected." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const p = useProgress();
  const [confirm, setConfirm] = useState(false);
  const vals = Object.values(p.stars);
  const stars = vals.reduce((a, b) => a + b, 0), passed = vals.filter((x) => x > 0).length;
  const items = [["⭐", p.xp, "XP earned"], ["🔥", p.streak, "Day streak"], ["🏅", `${passed} / ${LEVELS.length}`, "Levels passed"], ["✨", `${stars} / ${LEVELS.length * 3}`, "Stars collected"]] as const;
  return (
    <>
      <h1 className="title-gradient my-1 text-4xl leading-tight sm:text-5xl">My dashboard</h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3.5">
        {items.map(([e, v, l]) => (
          <div key={l} className="card-soft p-3.5">
            <div className="text-4xl" aria-hidden="true">{e}</div>
            <h3 className="my-1 text-2xl">{v}</h3>
            <div className="text-sm text-muted-foreground">{l}</div>
          </div>
        ))}
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        {confirm ? (
          <>
            <button type="button" className="btn3d alt" onClick={() => { setProgress(resetProgress); setConfirm(false); }}>Yes, reset my progress</button>
            <button type="button" className="btn3d ghost" onClick={() => setConfirm(false)}>Cancel</button>
          </>
        ) : (
          <button type="button" className="btn3d ghost" onClick={() => setConfirm(true)}>Reset my progress</button>
        )}
      </div>
      <section className="card-soft mt-5 p-4"><h2 className="m-0 text-xl">21-Day English Power Challenge</h2><p className="text-sm text-muted-foreground">Preview the curriculum while the lessons are being reviewed. Challenge progress will be separate from your existing levels.</p><Link to="/challenge" className="btn3d ghost">View challenge topics</Link></section>
      <p className="mt-3 text-sm text-muted-foreground">Progress is saved on this device. Sign in with Google to keep your stars, XP and unlocked levels on every device.</p>
    </>
  );
}
