import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { awards, reviews } from "@/lib/cafe-data";
import interior from "@/assets/gallery-cafe-interior-opt.webp.asset.json";
import steak from "@/assets/gallery-ribeye-steak-opt.webp.asset.json";
import event from "@/assets/gallery-special-event-opt.webp.asset.json";
import home from "@/assets/home-cafe-fausse-opt.webp.asset.json";
import tiramisu from "@/assets/menu/menu-tiramisu-opt.webp.asset.json";
import bruschetta from "@/assets/menu/menu-bruschetta-opt.webp.asset.json";
import wine from "@/assets/menu/menu-wine-opt.webp.asset.json";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Café Fausse" },
      { name: "description", content: "Our dining room, dishes, events, awards and reviews." },
      { property: "og:title", content: "Gallery — Café Fausse" },
      {
        property: "og:description",
        content: "Our dining room, dishes, events, awards and reviews.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

const photos = [
  { src: interior.url, caption: "The dining room", group: "Interior ambiance" },
  { src: tiramisu.url, caption: "Tiramisu, finished with cocoa", group: "Signature dishes" },
  { src: steak.url, caption: "Ribeye steak", group: "Signature dishes" },
  { src: bruschetta.url, caption: "Tomato and basil bruschetta", group: "From the kitchen" },
  { src: event.url, caption: "An evening celebration", group: "Special events" },
  { src: wine.url, caption: "A glass for the evening", group: "At the table" },
  { src: home.url, caption: "Welcome to Café Fausse", group: "Interior ambiance" },
];

function GalleryPage() {
  const [active, setActive] = useState<number | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const open = active !== null;
  const photo = active === null ? null : photos[active];
  const move = (step: number) =>
    setActive((i) => (i === null ? i : (i + step + photos.length) % photos.length));
  const openPhoto = (i: number, el: HTMLElement) => {
    lastTrigger.current = el;
    setActive(i);
  };
  const closePhoto = () => {
    setActive(null);
    lastTrigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        move(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <main className="editorial-page gallery-page">
      <section className="gallery-opening">
        <img
          src={interior.url}
          alt="Wide view of the candlelit Café Fausse dining room"
          fetchPriority="high"
        />
        <div>
          <p className="eyebrow">Moments · Café Fausse</p>
          <h1>
            A closer look
            <br />
            at the evening.
          </h1>
        </div>
      </section>
      <section className="gallery-grid" aria-label="Café Fausse photographs">
        {photos.map((p, i) => (
          <button
            key={p.caption}
            onClick={(e) => openPhoto(i, e.currentTarget)}
            className={`gallery-tile gallery-tile-${i + 1} group`}
            aria-label={`Open photo: ${p.caption}`}
          >
            <img src={p.src} alt={p.caption} loading="lazy" />
            <span>
              <small>{p.group}</small>
              {p.caption}
              <b aria-hidden="true">↗</b>
            </span>
          </button>
        ))}
      </section>
      <Dialog open={open} onOpenChange={(o) => !o && closePhoto()}>
        <DialogContent
          className="max-w-5xl border-none bg-ink p-0 text-ink-foreground"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            lastTrigger.current?.focus();
          }}
        >
          <DialogTitle className="sr-only">{photo?.caption ?? "Photo"}</DialogTitle>
          {photo && (
            <figure>
              <img
                src={photo.src}
                alt={photo.caption}
                className="max-h-[80vh] w-full object-contain"
              />
              <figcaption className="flex items-center justify-between gap-4 p-4 text-sm text-ink-foreground/80">
                <span>
                  {photo.group} · {photo.caption}
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => move(-1)}
                    className="border border-ink-foreground/40 bg-ink-foreground/10 p-2.5 hover:bg-ink-foreground/20 hover:text-gold"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => move(1)}
                    className="border border-ink-foreground/40 bg-ink-foreground/10 p-2.5 hover:bg-ink-foreground/20 hover:text-gold"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </span>
              </figcaption>
            </figure>
          )}
        </DialogContent>
      </Dialog>
      <section className="border-t border-border bg-ink text-ink-foreground">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-5xl">Awards</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {awards.map((a) => (
              <div key={a.title} className="border border-ink-foreground/15 p-8">
                <Award className="text-gold" />
                <p className="mt-4 font-display text-2xl">{a.title}</p>
                <p className="mt-1 text-sm text-ink-foreground/60">{a.year}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2">
        {reviews.map((r) => (
          <blockquote key={r.source} className="border-l-2 border-accent pl-6">
            <p className="font-display text-3xl italic">“{r.quote}”</p>
            <footer className="mt-3 text-xs tracking-[0.3em] text-primary uppercase">
              — {r.source}
            </footer>
          </blockquote>
        ))}
      </section>
    </main>
  );
}
