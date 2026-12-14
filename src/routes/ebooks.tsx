import { createFileRoute } from "@tanstack/react-router";
import { BookCard } from "@/components/BookCard";
import { BOOKS } from "@/lib/content";

export const Route = createFileRoute("/ebooks")({
  head: () => ({
    meta: [
      { title: "Digital Ebooks — Anime Wonderlands" },
      { name: "description", content: "Ebooks for learning English and Korean, social media growth and kids printables. Buy securely on Razorpay." },
      { property: "og:title", content: "Digital Ebooks — Anime Wonderlands" },
      { property: "og:description", content: "Ebooks for learning English and Korean, social media growth and kids printables. Buy securely on Razorpay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <>
      <h1 className="title-gradient my-1 text-4xl leading-tight sm:text-5xl">Digital ebooks</h1>
      <p className="text-muted-foreground">Pick an ebook and complete your purchase securely on the Razorpay page.</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3.5">
        {BOOKS.map((b) => <BookCard key={b.url} book={b} />)}
      </div>
    </>
  ),
});
