import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import logo from "@/assets/anime-wonderlands-logo.jpg.asset.json";
import { TAGLINE } from "@/lib/content";
import { AccountButton } from "./AccountSync";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/learn", label: "Learn English" },
  { to: "/ebooks", label: "Digital Ebooks" },
  { to: "/books", label: "Physical Books" },
  { to: "/courses", label: "Courses" },
  { to: "/dashboard", label: "My Dashboard" },
] as const;

type Theme = "system" | "light" | "dark";

function useTheme() {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    const t = localStorage.getItem("aw-theme");
    if (t === "light" || t === "dark") setTheme(t);
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  const cycle = () => {
    const next: Theme = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    setTheme(next);
    if (next === "system") localStorage.removeItem("aw-theme"); else localStorage.setItem("aw-theme", next);
  };
  return { theme, cycle };
}

function Petals() {
  const [petals, setPetals] = useState<{ left: number; dur: number; delay: number; scale: number }[]>([]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPetals(Array.from({ length: 14 }, () => ({ left: Math.random() * 100, dur: 9 + Math.random() * 9, delay: Math.random() * 12, scale: 0.7 + Math.random() * 0.8 })));
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <i key={i} className="petal" style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `-${p.delay}s`, scale: String(p.scale) }} />
      ))}
    </div>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { theme, cycle } = useTheme();
  const icon = theme === "dark" ? "🌙" : theme === "light" ? "☀️" : "🌗";
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-card focus:p-2">Skip to content</a>
      <Petals />
      <header className="sticky top-0 z-20 border-b border-border backdrop-blur-md" style={{ background: "var(--header)" }}>
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 px-3.5 py-2">
          <Link to="/" className="flex min-w-0 items-center gap-2.5 no-underline">
            <img src={logo.url} alt="Anime Wonderlands logo" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full border-2 object-cover" style={{ borderColor: "var(--gold)" }} />
            <span className="title-gradient truncate text-xl font-black">Anime Wonderlands</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
          <AccountButton />
          <button type="button" onClick={cycle} className="btn3d ghost shrink-0" style={{ padding: "8px 12px" }} aria-label={`Theme: ${theme}. Change theme`}>
            {icon}
          </button>
          </div>
        </div>
        <nav aria-label="Main" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2.5 pb-2">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }}
              className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-extrabold text-muted-foreground no-underline"
              activeProps={{ className: "bg-primary text-primary-foreground", "aria-current": "page" }}>
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main" className="relative z-[2] mx-auto max-w-5xl px-3.5 pb-12 pt-5">{children}</main>
      <footer className="relative z-[2] p-5 text-center text-sm text-muted-foreground">{TAGLINE} · Anime Wonderlands.com by Aditi</footer>
    </>
  );
}
