import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "Courses — Anime Wonderlands" },
      { name: "description", content: "Courses with chapters, videos, worksheets and quizzes are coming soon." },
      { property: "og:title", content: "Courses — Anime Wonderlands" },
      { property: "og:description", content: "Courses with chapters, videos, worksheets and quizzes are coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <>
      <h1 className="title-gradient my-1 text-4xl leading-tight sm:text-5xl">Courses</h1>
      <div className="card-soft p-3.5">
        <h3 className="mb-1 text-base">Courses are coming</h3>
        <p className="text-muted-foreground">Published courses with chapters, videos, worksheets and quizzes will appear here.</p>
      </div>
    </>
  ),
});
