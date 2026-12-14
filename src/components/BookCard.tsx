import type { Book } from "@/lib/content";

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="card-soft flex flex-col p-3.5 backdrop-blur-sm">
      <div className="mb-2.5 grid h-32 place-items-center rounded-2xl text-5xl" style={{ background: book.cover }} aria-hidden="true">{book.emoji}</div>
      <h3 className="mb-1 text-base">{book.title}</h3>
      <p className="min-h-5 text-sm text-muted-foreground">{book.note}</p>
      <a className="btn3d mt-auto w-full" style={{ marginTop: 10 }} href={book.url} target="_blank" rel="noopener noreferrer">
        Get Your Copy Today<span className="sr-only"> (opens Razorpay in a new tab)</span>
      </a>
    </article>
  );
}
