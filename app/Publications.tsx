import Link from "next/link";
import styles from "./publications.module.css";

import { getEditions, getMagazines } from "@/lib/publications";

export default async function Publications() {
  const [magazines, editions, express] = await Promise.all([
    getMagazines(), getEditions("maps"), getEditions("express"),
  ]);
  const latest = [
    {
      title: "Vascco Lifestyle Magazine",
      date: magazines[0].date,
      image: magazines[0].cover,
      href: "/vascco-magazines/",
    },
    {
      title: "iPondy Traveler Map",
      date: editions[0].date,
      image: editions[0].thumbnail,
      href: "/ipondy-maps/",
    },
    {
      title: "iPondy Express",
      date: express[0].date,
      image: express[0].thumbnail,
      href: "/ipondy-express/",
    },
  ];


  return (
    <section id="publications" className={styles.section} aria-labelledby="publications-title">
      <header>
        <span>Vascco</span>
        <h2 className="display" id="publications-title">Publications <em>&amp; Media</em></h2>
        <p>Check out Vascco Publications such as Vascco Lifestyle Magazine, iPondy Traveler Map, and iPondy Express. Also, explore more on the Lifestyle Media TV Channel.</p>
      </header>
      <div className={styles.grid}>
        {latest.map(({ title, date, image, href }) => (
          <Link key={href} href={href}>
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
          </Link>
        ))}
      </div>
    </section>
  );
}
