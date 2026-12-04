import { createFileRoute, Link } from "@tanstack/react-router";
import interior from "@/assets/gallery-cafe-interior-opt.webp.asset.json";
import steak from "@/assets/gallery-ribeye-steak-opt.webp.asset.json";
import event from "@/assets/gallery-special-event-opt.webp.asset.json";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Café Fausse" },
      {
        name: "description",
        content: "Founded in 2010 by Chef Antonio Rossi and restaurateur Maria Lopez.",
      },
      { property: "og:title", content: "About Café Fausse" },
      { property: "og:description", content: "Our history, mission and founders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const founders = [
  {
    name: "Chef Antonio Rossi",
    role: "Co-founder & Executive Chef",
    bio: "Raised among the family kitchens of Italy, Antonio brings decades of classical training to every plate. His cooking honors the traditional recipes he grew up with while embracing modern techniques, seasonal produce and a relentless attention to detail.",
    image: steak.url,
    alt: "A carefully finished Café Fausse dish",
  },
  {
    name: "Maria Lopez",
    role: "Co-founder & Restaurateur",
    bio: "Maria shapes the experience beyond the kitchen — the warmth of the welcome, the rhythm of service and the character of the dining room. Her vision is a restaurant where every guest leaves with an evening worth remembering.",
    image: event.url,
    alt: "Guests gathered for an evening at Café Fausse",
  },
];

function AboutPage() {
  return (
    <main className="editorial-page about-page">
      <section className="about-opening">
        <div className="about-opening-copy">
          <p className="eyebrow">Our Story · Est. 2010</p>
          <h1>
            From kitchen
            <br />
            to <em>dining room.</em>
          </h1>
          <p>
            Founded in 2010 by Chef Antonio Rossi and restaurateur Maria Lopez, Café Fausse blends
            traditional Italian flavors with modern culinary innovation.
          </p>
          <p>
            Our mission is to provide an unforgettable dining experience that reflects both quality
            and creativity.
          </p>
        </div>
        <figure className="about-opening-image">
          <img src={interior.url} alt="Candlelit dining room at Café Fausse" fetchPriority="high" />
          <figcaption>A room made for lingering.</figcaption>
        </figure>
      </section>
      <section className="about-beats" aria-label="An evening at Café Fausse">
        <article className="about-beat">
          <span>01 / THE PREP</span>
          <img
            src={event.url}
            alt="Fresh ingredients gathered for an evening's service"
            loading="lazy"
          />
          <p>Good evenings begin with good ingredients.</p>
        </article>
        <article className="about-beat">
          <span>02 / THE KITCHEN</span>
          <img src={steak.url} alt="A dish finished with care in the kitchen" loading="lazy" />
          <p>Every plate leaves the kitchen with intention.</p>
        </article>
        <article className="about-beat">
          <span>03 / THE ROOM</span>
          <img src={interior.url} alt="The dining room ready for service" loading="lazy" />
          <p>Then the doors open, and the evening begins.</p>
        </article>
      </section>
      <section className="founders-story">
        <p className="eyebrow">The people behind the evening</p>
        {founders.map((f, i) => (
          <article key={f.name} className={`founder-row ${i % 2 ? "founder-row-reverse" : ""}`}>
            <img src={f.image} alt={f.alt} loading="lazy" />
            <div>
              <p className="eyebrow">{f.role}</p>
              <h2>{f.name}</h2>
              <p>{f.bio}</p>
            </div>
          </article>
        ))}
      </section>
      <section className="about-mission">
        <p className="eyebrow">What we believe</p>
        <h2>
          Make room for
          <br />
          <em>the good things.</em>
        </h2>
        <p>
          Our mission is to create an unforgettable dining experience, guided by care, creativity,
          and a commitment to locally sourced ingredients from regional farms and producers.
        </p>
        <Link to="/reservations" className="editorial-button">
          Reserve a Table <span>↗</span>
        </Link>
      </section>
    </main>
  );
}
