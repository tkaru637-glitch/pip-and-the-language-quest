import { createFileRoute, Link } from "@tanstack/react-router";
import { CHALLENGE_TOPICS } from "@/lib/challenge";

export const Route = createFileRoute("/challenge")({
  head: () => ({ meta: [
    { title: "21-Day English Power Challenge — Anime Wonderlands" },
    { name: "description", content: "Preview 21 daily beginner English topics with Pip: learn, practise and build a learning habit." },
    { property: "og:title", content: "21-Day English Power Challenge — Anime Wonderlands" },
    { property: "og:description", content: "Explore the 21-day English curriculum. Lessons are being prepared for review." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ChallengePreview,
});
function ChallengePreview() {
  return <>
    <span className="text-sm font-extrabold text-primary">LEARN WITH PIP · ONE DAY AT A TIME</span>
    <h1 className="title-gradient my-2 text-4xl leading-tight sm:text-5xl">21-Day English Power Challenge</h1>
    <p className="text-muted-foreground">Small steps for mixed-age beginners. Learn new words, listen, build sentences and practise speaking with Hindi and Marathi help.</p>
    <section className="card-soft my-5 p-5" aria-labelledby="preview-status">
      <h2 id="preview-status" className="m-0 text-xl">Curriculum preview · lessons in preparation</h2>
      <p className="mb-0 text-muted-foreground">These are the approved topic titles. The lesson material is awaiting review, so enrolment and daily lessons are not open yet. Your existing levels and progress are unchanged.</p>
    </section>
    <div className="mb-5 grid gap-3 sm:grid-cols-3">
      {[["1. Learn", "Meet the words and patterns with Pip."], ["2. Practise", "Listen, arrange, speak or type, and correct mistakes."], ["3. Build a habit", "After completion, the next day opens on the next calendar day."]].map(([title, text]) => <section key={title} className="card-soft p-4"><h2 className="m-0 text-lg">{title}</h2><p className="mb-0 text-sm text-muted-foreground">{text}</p></section>)}
    </div>
    <h2 className="text-2xl">Your 21-day journey</h2>
    <ol className="grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3" aria-label="Challenge topics">
      {CHALLENGE_TOPICS.map((topic, index) => <li key={topic} className="card-soft flex items-start gap-3 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-black text-primary-foreground" aria-hidden="true">{index + 1}</span>
        <div className="min-w-0"><p className="m-0 text-xs font-bold text-muted-foreground">Day {index + 1}</p><h3 className="my-1 text-lg">{topic}</h3><span className="text-xs text-muted-foreground">{[7, 14, 21].includes(index + 1) ? "Review checkpoint · coming soon" : "Daily lesson · coming soon"}</span></div>
      </li>)}
    </ol>
    <p className="text-sm text-muted-foreground">Hindi and Marathi explanations are drafts pending native-speaker review. This challenge builds a practice habit; it does not promise fluency in 21 days.</p>
    <Link to="/learn" className="btn3d">Practise the existing 5 levels</Link>
  </>;
}
