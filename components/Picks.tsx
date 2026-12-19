import Link from "next/link";
import Image from "next/image";
import styles from "./Picks.module.css";

export const stays = [
  ["Radisson Resort Pondicherry Bay", "/stay-1.jpg"],
  ["Maison Perumal", "/stay-2.jpg"],
  ["Grand Hotel D’Europe", "/stay-3.jpg"],
  ["The Residency Towers", "/stay-4.jpg"],
];

const dining = [
  ["PY Café", "/dining-1.webp"],
  ["Flaming Dragon", "/dining-2.webp"],
  ["Aventure Nightlife", "/dining-3.webp"],
  ["Coromandel Café", "/dining-4.webp"],
];

const sections = {
  stays: {
    title: <>Where to <em>stay</em></>,
    description: "Four places to stay in Pondicherry, from heritage rooms to a bayside resort.",
    venues: stays,
  },
  "wine-and-dine": {
    title: <>Wine <em>&amp; Dine</em></>,
    description: "From pasta at PY Café to cocktails at Aventure, here are four Pondicherry favourites.",
    venues: dining,
  },
  activities: {
    title: <>Things to <em>do</em></>,
    description: "Explore the sounds of Auroville, ride a horse, go scuba diving or try jet skiing.",
    venues: [
      ["Svaram Sound Experience", "/activity-1.webp"],
      ["Red Earth Riding School", "/activity-2.webp"],
      ["Urban Nomad Adventure", "/activity-3.webp"],
      ["Sandunes Paradise Beach", "/activity-4.webp"],
    ],
  },
};

export default function Picks({ id }: { id: keyof typeof sections }) {
  const { title, description, venues } = sections[id];
  return (
    <section id={id} className={styles.section} aria-labelledby={id + "-title"}>
      <header>
        <span>Vascco’s picks</span>
        <h2 className="display" id={id + "-title"}>{title}</h2>
        <p>{description}</p>
        {id==="stays" && <Link className="btn" href="/stay-pondicherry">Browse stays</Link>}
        {id==="activities" && <Link className="btn" href="/activities-pondicherry">See all activities</Link>}
      </header>
      <div className={styles.grid}>
        {venues.map(([name, photo]) => (
          <article key={photo}>
            <div className={styles.photo}>
              <Image src={photo} alt="" fill sizes="(max-width: 560px) 92vw, (max-width: 1000px) 45vw, (max-width: 1720px) 22vw, 380px" />
            </div>
            <h3 className="display">{name}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
