import { createFileRoute, Link } from "@tanstack/react-router";
import tiramisu from "@/assets/menu/menu-tiramisu-opt.webp.asset.json";
import heroRoom from "@/assets/gallery-cafe-interior-opt.webp.asset.json";
import steak from "@/assets/gallery-ribeye-steak-opt.webp.asset.json";
import bruschetta from "@/assets/menu/menu-bruschetta-opt.webp.asset.json";
import interior from "@/assets/home-cafe-fausse-opt.webp.asset.json";
import { contact } from "@/lib/cafe-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CafÃ© Fausse â€” Fine Italian Dining in Washington, DC" },
      {
        name: "description",
        content:
          "Traditional Italian flavors meet modern culinary innovation. Reserve your table at CafÃ© Fausse.",
      },
      { property: "og:title", content: "CafÃ© Fausse â€” Fine Italian Dining" },
      {
        property: "og:description",
        content: "Traditional Italian flavors meet modern culinary innovation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="editorial-home">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow">Washington, DC Â· Since 2010</p>
          <p className="home-brand">CafÃ© Fausse</p>
          <h1>
            An evening
            <br />
            at CafÃ© Fausse.
          </h1>
          <p className="hero-deck">
            Candlelit Italian dinners, thoughtful hospitality, and the pleasure of one more course.
          </p>
          <div className="home-actions">
            <Link to="/reservations" className="editorial-button">
              Reserve a Table <span>â†—</span>
            </Link>
            <Link to="/menu" className="editorial-link">
              View Menu
            </Link>
          </div>
        </div>
        <figure className="home-hero-image">
          <img
            src={heroRoom.url}
            alt="The warmly lit dining room at Café Fausse, set for an evening of Italian dining"
            fetchPriority="high"
          />
          <figcaption>Settle in. Make an evening of it.</figcaption>
        </figure>
        <span className="home-index">01 â€” YOUR EVENING STARTS HERE</span>
      </section>
      <section className="evening-sequence" aria-label="An evening at Café Fausse">
        <div className="reveal-intro">
          <p className="eyebrow">From antipasti to dolce</p>
          <h2>
            The evening,
            <br />
            <em>course by course.</em>
          </h2>
        </div>
        <div className="reveal-frames">
          {[
            {
              label: "01 / ANTIPASTI",
              title: "A little something to begin.",
              detail: "Tomatoes, basil, olive oil, and warm toasted bread.",
              image: bruschetta.url,
              alt: "Tomato and basil bruschetta from the Café Fausse menu",
            },
            {
              label: "02 / THE MAIN",
              title: "A favorite for the table.",
              detail: "A prime ribeye, served with garlic mashed potatoes.",
              image: steak.url,
              alt: "Café Fausse ribeye steak with garlic mashed potatoes",
            },
            {
              label: "03 / DOLCE",
              title: "A sweet final note.",
              detail: "Classic Italian tiramisu layered with mascarpone and cocoa.",
              image: tiramisu.url,
              alt: "Café Fausse tiramisu layered with mascarpone and cocoa",
            },
          ].map((frame, i) => (
            <article key={frame.label} className={`reveal-frame reveal-frame-${i + 1}`}>
              <div className="reveal-photo">
                <img src={frame.image} alt={frame.alt} loading="lazy" />
              </div>
              <div className="reveal-caption">
                <p className="eyebrow">{frame.label}</p>
                <h3>{frame.title}</h3>
                <p>{frame.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="home-room">
        <img
          src={interior.url}
          alt="The warm candlelit dining room at CafÃ© Fausse"
          loading="lazy"
        />
        <div className="room-overlay">
          <p className="eyebrow">The evening is yours</p>
          <h2>
            Stay for
            <br />
            <em>another moment.</em>
          </h2>
          <Link to="/reservations" className="editorial-button">
            Find your table <span>â†—</span>
          </Link>
        </div>
      </section>
      <section className="home-visit">
        <div>
          <p className="eyebrow">Come find us</p>
          <h2>
            A place at
            <br />
            the table.
          </h2>
        </div>
        <div className="visit-detail">
          <p className="eyebrow">Visit</p>
          <p>{contact.address}</p>
          <p className="eyebrow">Call</p>
          <a href="tel:+12025554567">{contact.phone}</a>
        </div>
        <div className="visit-detail">
          <p className="eyebrow">Hours</p>
          {contact.hours.map((h) => (
            <p key={h.days}>
              {h.days}
              <br />
              <span>{h.time}</span>
            </p>
          ))}
          <Link to="/reservations" className="editorial-link">
            Reserve a Table â†—
          </Link>
        </div>
      </section>
    </div>
  );
}
