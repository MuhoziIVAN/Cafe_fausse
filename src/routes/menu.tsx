import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/SiteLayout";
import { formatPrice, menu } from "@/lib/cafe-data";
import bruschetta from "@/assets/menu/menu-bruschetta-opt.webp.asset.json";
import ribeye from "@/assets/menu/menu-ribeye-opt.webp.asset.json";
import tiramisu from "@/assets/menu/menu-tiramisu-opt.webp.asset.json";
import wine from "@/assets/menu/menu-wine-opt.webp.asset.json";
import basil from "@/assets/menu/garnish-basil.webp.asset.json";
import tomato from "@/assets/menu/garnish-tomato.webp.asset.json";
import rosemary from "@/assets/menu/garnish-rosemary.webp.asset.json";
import garlic from "@/assets/menu/garnish-garlic.webp.asset.json";
import chocolate from "@/assets/menu/garnish-chocolate.webp.asset.json";
import cocoa from "@/assets/menu/garnish-cocoa.webp.asset.json";
import beans from "@/assets/menu/garnish-coffee-beans.webp.asset.json";
import cinnamon from "@/assets/menu/garnish-cinnamon.webp.asset.json";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — Café Fausse" },
      { name: "description", content: "Starters, main courses, desserts and beverages at Café Fausse." },
      { property: "og:title", content: "Menu — Café Fausse" },
      { property: "og:description", content: "Starters, main courses, desserts and beverages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MenuPage,
});

type Layer = {
  src: string;
  depth: "far" | "mid" | "near";
  pos: string; // position + width classes
  rotate: number;
  mobileHide?: boolean;
};

const speed = { far: 0.2, mid: 0.35, near: 0.6 } as const;

const scenes: Record<string, { dish: { src: string; alt: string }; layers: Layer[] }> = {
  Starters: {
    dish: { src: bruschetta.url, alt: "Bruschetta with diced tomato and basil on a wooden board" },
    layers: [
      { src: basil.url, depth: "far", pos: "left-[4%] top-[8%] w-16", rotate: -25, mobileHide: true },
      { src: tomato.url, depth: "far", pos: "right-[6%] top-[12%] w-14", rotate: 15, mobileHide: true },
      { src: basil.url, depth: "mid", pos: "left-[38%] bottom-[6%] w-20", rotate: 140 },
      { src: tomato.url, depth: "near", pos: "-left-4 bottom-[18%] w-24", rotate: -10, mobileHide: true },
    ],
  },
  "Main Courses": {
    dish: { src: ribeye.url, alt: "Sliced ribeye steak with garlic mashed potatoes and rosemary" },
    layers: [
      { src: rosemary.url, depth: "far", pos: "right-[5%] top-[6%] w-24", rotate: 30, mobileHide: true },
      { src: garlic.url, depth: "far", pos: "left-[45%] top-[10%] w-12", rotate: -20, mobileHide: true },
      { src: rosemary.url, depth: "mid", pos: "right-[40%] bottom-[8%] w-28", rotate: -60 },
      { src: garlic.url, depth: "near", pos: "-right-2 bottom-[14%] w-20", rotate: 25, mobileHide: true },
    ],
  },
  Desserts: {
    dish: { src: tiramisu.url, alt: "Slice of tiramisu dusted with cocoa" },
    layers: [
      { src: cocoa.url, depth: "far", pos: "left-[6%] top-[6%] w-24", rotate: 0, mobileHide: true },
      { src: chocolate.url, depth: "far", pos: "right-[8%] top-[14%] w-14", rotate: 35, mobileHide: true },
      { src: chocolate.url, depth: "mid", pos: "left-[42%] bottom-[6%] w-20", rotate: -15 },
      { src: cinnamon.url, depth: "near", pos: "-left-6 bottom-[20%] w-28", rotate: 50, mobileHide: true },
    ],
  },
  Beverages: {
    dish: { src: wine.url, alt: "Glass of red wine beside an espresso cup" },
    layers: [
      { src: beans.url, depth: "far", pos: "right-[6%] top-[8%] w-16", rotate: 20, mobileHide: true },
      { src: beans.url, depth: "far", pos: "left-[44%] top-[12%] w-12", rotate: -40, mobileHide: true },
      { src: beans.url, depth: "mid", pos: "right-[38%] bottom-[6%] w-20", rotate: 75 },
    ],
  },
};

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

function MenuPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState(slug(menu[0]?.category ?? "starters"));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      const sections = root.querySelectorAll<HTMLElement>("[data-menu-section]");
      // Deterministic: the section whose box contains the viewport's middle line wins,
      // with a narrow band so the first/last section still activates at the page edges.
      const band = window.innerHeight * 0.04;
      let active: string | null = null;
      sections.forEach((sec) => {
        const r = sec.getBoundingClientRect();
        if (active === null && r.top <= mid + band && r.bottom > mid - band) active = sec.id;
        if (reduced.matches) return;
        const offset = r.top + r.height / 2 - mid;
        const travel = mobile.matches ? 0.4 : 1;
        sec.querySelectorAll<HTMLElement>("[data-speed]").forEach((el) => {
          const s = Number(el.dataset["speed"] ?? 0);
          el.style.transform = `translate3d(0, ${(offset * s * travel * 0.5).toFixed(1)}px, 0)`;
        });
      });
      const first = sections[0];
      if (active === null && first && first.getBoundingClientRect().top > mid) active = first.id;
      if (active !== null) setTheme(active);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="menu-scene" data-menu-theme={theme}>
      <PageHeader eyebrow="La Carta" title="Our Menu" intro="Seasonal Italian cooking, made with locally sourced ingredients." />

      <nav aria-label="Menu sections" className="menu-nav menu-line sticky top-[72px] z-30 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3 text-xs tracking-[0.2em] uppercase md:gap-8 md:tracking-[0.25em]">
          <div className="flex min-w-0 flex-1 gap-5 overflow-x-auto whitespace-nowrap py-1 md:gap-8">
          {menu.map((section) => {
            const id = slug(section.category);
            return (
              <a
                key={section.category}
                href={`#${id}`}
                aria-current={theme === id ? "true" : undefined}
                className={theme === id ? "underline underline-offset-8" : "menu-muted hover:underline underline-offset-8"}
              >
                {section.category}
              </a>
            );
          })}
          </div>
          <Link to="/reservations" className="menu-btn shrink-0 whitespace-nowrap px-3 py-2 hover:opacity-90 md:px-5 md:py-2.5">
            <span className="md:hidden">Reserve</span><span className="hidden md:inline">Reserve a Table</span>
          </Link>
        </div>
      </nav>

      <div className="pb-24">
        {menu.map((section, i) => {
          const scene = scenes[section.category];
          const flip = i % 2 === 1;
          return (
            <section
              key={section.category}
              id={slug(section.category)}
              data-menu-section
              className="relative scroll-mt-32 overflow-hidden py-20 md:py-28"
            >
              {scene?.layers.map((l, j) => (
                <img
                  key={j}
                  src={l.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  data-speed={speed[l.depth]}
                  data-depth={l.depth}
                  data-mobile={l.mobileHide ? "hide" : undefined}
                  style={{ rotate: `${l.rotate}deg` }}
                  className={`menu-layer ${l.pos}`}
                />
              ))}
              <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2 md:items-center md:gap-16">
                <figure className={`pointer-events-none ${flip ? "md:order-2" : ""}`}>
                  {scene && (
                    <img
                      src={scene.dish.src}
                      alt={scene.dish.alt}
                      loading="lazy"
                      data-speed={0.04}
                      className="mx-auto aspect-square w-full max-w-md object-contain drop-shadow-2xl will-change-transform"
                    />
                  )}
                </figure>
                <div>
                  <h2 className="text-5xl">{section.category}</h2>
                  <ul className="menu-line mt-8 border-t">
                    {section.items.map((item) => (
                      <li key={item.name} className="menu-line border-b py-5">
                        <div className="flex items-baseline gap-3">
                          <h3 className="min-w-0 text-2xl">{item.name}</h3>
                          <span className="menu-line flex-1 border-b border-dotted" />
                          <span className="menu-price shrink-0 font-medium">{formatPrice(item.price)}</span>
                        </div>
                        <p className="menu-muted mt-1 text-sm">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
