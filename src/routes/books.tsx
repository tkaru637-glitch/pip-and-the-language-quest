import { createFileRoute } from "@tanstack/react-router";
import { CATEGORIES } from "@/lib/content";

export const Route = createFileRoute("/books")({
  head: () => ({
    meta: [
      { title: "Physical Books — Anime Wonderlands" },
      { name: "description", content: "Books for Playgroup to Senior KG, Maths, English, EVS, GK, drawing, poems and stories. Bookstore opens soon." },
      { property: "og:title", content: "Physical Books — Anime Wonderlands" },
      { property: "og:description", content: "Books for Playgroup to Senior KG, Maths, English, EVS, GK, drawing, poems and stories. Bookstore opens soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <>
      <h1 className="title-gradient my-1 text-4xl leading-tight sm:text-5xl">Physical books</h1>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Book categories">
        {CATEGORIES.map((c) => <li key={c} className="card-soft rounded-full px-3.5 py-2 text-sm font-extrabold">{c}</li>)}
      </ul>
      <div className="card-soft mt-4 p-3.5">
        <h3 className="mb-1 text-base">Bookstore opens soon</h3>
        <p className="text-muted-foreground">The catalogue, cart, checkout and stock tracking are part of the full build. No books are listed yet.</p>
      </div>
    </>
  ),
});
