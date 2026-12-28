import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import logo from "@/assets/anime-wonderlands-logo.jpg.asset.json";
import { BookCard } from "@/components/BookCard";
import { Pip } from "@/components/Pip";
import { BOOKS, TAGLINE } from "@/lib/content";
import { say } from "@/lib/speech";

const HOME_BOOKS = ["https://rzp.io/rzp/EnglishChallenge", "https://rzp.io/rzp/koreanChallenge", "https://rzp.io/rzp/FfmMXHxd", "https://rzp.io/rzp/AnimeWonderlands"];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Anime Wonderlands — Learn English From Today" },
      { name: "description", content: "Short, game-style English lessons with Hindi and Marathi help, Pip the talking bird, and digital ebooks by Aditi." },
      { property: "og:title", content: "Anime Wonderlands — Learn English From Today" },
      { property: "og:description", content: "Short, game-style English lessons with Hindi and Marathi help, Pip the talking bird, and digital ebooks by Aditi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [bubble, setBubble] = useState("Hi! I’m Pip, your learning buddy. Tap me to hear me.");
  const hello = () => { const t = "Hi! I am Pip, your learning buddy. Let’s learn English together!"; setBubble(t); say(t); };
  return (
    <>
      <section className="grid items-center gap-5 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h1 className="title-gradient my-1 text-4xl leading-tight sm:text-5xl">Learn English From Today</h1>
          <p className="font-extrabold tracking-wide text-muted-foreground">{TAGLINE}</p>
          <p className="text-muted-foreground">Short, game-style lessons with Hindi and Marathi help. Cross levels, collect stars and keep your streak alive.</p>
          <div className="my-3 flex items-end gap-2.5">
            <Pip onClick={hello} label="Tap Pip to hear him" />
            <p className="bubble m-0 flex-1" aria-live="polite">{bubble}</p>
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2.5">
            <Link to="/challenge" className="btn3d">START 21-DAY ENGLISH CHALLENGE</Link>
            <Link to="/learn" className="btn3d ghost">Start Learning</Link>
            <a className="btn3d alt" href="https://rzp.io/rzp/EnglishChallenge" target="_blank" rel="noopener noreferrer">Get Your Copy Today</a>
          </div>
        </div>
        <img src={logo.url} alt="Anime Wonderlands badge with Aditi, a girl reading, a dog and a castle" width={380} height={380}
          fetchPriority="high" className="hero-badge w-full max-w-[380px] justify-self-center rounded-full" />
      </section>
      <svg className="mt-2.5 block h-[90px] w-full rounded-3xl" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70 Q100 30 200 65 T400 55 V90 H0Z" fill="#c9f2d4" /><path d="M0 80 Q120 50 220 78 T400 70 V90 H0Z" fill="#a8e6bc" />
        <g fill="#9b7bff"><rect x="170" y="30" width="60" height="45" /><rect x="160" y="40" width="14" height="35" /><rect x="226" y="40" width="14" height="35" />
          <path d="M170 30 l30 -26 l30 26z" fill="#ff6fb5" /><path d="M160 40 l7 -16 l7 16z" /><path d="M226 40 l7 -16 l7 16z" /></g>
      </svg>
      <h2 className="mb-2 mt-6 text-2xl">Digital ebooks</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3.5">
        {BOOKS.filter((b) => HOME_BOOKS.includes(b.url)).map((b) => <BookCard key={b.url} book={b} />)}
      </div>
    </>
  );
}
