import magazines from "./vascco-magazines/issues.json";
import express from "./ipondy-express/issues.json";
import { editions, path as mapPath } from "./ipondy-maps/MapGallery";
import styles from "./publications.module.css";

const latest = [
  {
    title: "Vascco Lifestyle Magazine",
    date: magazines[0].date,
    image: `/issues/${magazines[0].id}-1.webp`,
    href: "/vascco-magazines/",
  },
  {
    title: "iPondy Traveler Map",
    date: editions[0].date,
    image: mapPath + (editions[0].thumbnail ?? editions[0].file),
    href: "/ipondy-maps/",
  },
  {
    title: "iPondy Express",
    date: express[0].date,
    image: "/iPondy%20Express/" + express[0].thumbnail,
    href: "/ipondy-express/",
  },
];

export default function Publications() {
  return (
    <section id="publications" className={styles.section} aria-labelledby="publications-title">
      <header>
        <span>VASCCO</span>
        <h2 className="display" id="publications-title">PUBLICATIONS <em>&amp; MEDIA</em></h2>
        <p>Check out Vascco Publications such as Vascco Lifestyle Magazine, iPondy Traveler Map, and iPondy Express. Also, explore more on the Lifestyle Media TV Channel.</p>
      </header>
      <div className={styles.grid}>
        {latest.map(({ title, date, image, href }) => (
          <a key={href} href={href}>
            <div className={styles.art}>
              <img loading="lazy" src={image} alt="" />
            </div>
            <div className={styles.caption}>
              <div>
                <small>Latest edition · {date}</small>
                <h3 className="display">{title}</h3>
              </div>
              <span aria-hidden="true">↗</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
