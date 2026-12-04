import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { contact } from "@/lib/cafe-data";
import { Newsletter } from "./Newsletter";

const nav = [
  { to: "/menu", label: "Menu" },
  { to: "/reservations", label: "Reservations" },
  { to: "/about", label: "About Us" },
  { to: "/gallery", label: "Gallery" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <header className="sticky top-0 z-40 border-b border-ink-foreground/10 bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl tracking-wide">Café Fausse</Link>
          <nav className="hidden gap-8 text-sm tracking-widest uppercase md:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-ink-foreground/75 hover:text-gold" activeProps={{ className: "text-gold" }}>{n.label}</Link>
            ))}
          </nav>
          <button className="md:hidden" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="flex flex-col gap-4 px-6 pb-6 text-sm tracking-widest uppercase md:hidden">
            {nav.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)}>{n.label}</Link>)}
          </nav>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl">Café Fausse</p>
            <p className="mt-3 text-sm text-ink-foreground/70">{contact.address}</p>
            <p className="mt-1 text-sm text-ink-foreground/70">{contact.phone}</p>
          </div>
          <div>
            <p className="text-xs tracking-widest text-gold uppercase">Hours</p>
            {contact.hours.map((h) => (
              <p key={h.days} className="mt-2 text-sm text-ink-foreground/70">{h.days}: {h.time}</p>
            ))}
          </div>
          <div>
            <p className="text-xs tracking-widest text-gold uppercase">Newsletter</p>
            <p className="mt-2 mb-3 text-sm text-ink-foreground/70">Seasonal menus and events, straight to your inbox.</p>
            <Newsletter />
          </div>
        </div>
        <p className="border-t border-ink-foreground/10 py-5 text-center text-xs text-ink-foreground/50">© {new Date().getFullYear()} Café Fausse</p>
      </footer>
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="border-b border-border bg-secondary">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <p className="text-xs tracking-[0.3em] text-accent uppercase">{eyebrow}</p>
        <h1 className="mt-3 text-5xl md:text-6xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-muted-foreground">{intro}</p>}
      </div>
    </section>
  );
}
