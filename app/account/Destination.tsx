"use client";

import { useState } from "react";
import styles from "./account.module.css";

const scenes = [
  { title: "Coast", image: "/tours.jpg", alt: "Sunrise over the beach" },
  { title: "Dining", image: "/dining-1.webp", alt: "Fresh pasta served with herbs" },
  { title: "Events", image: "/events.jpg", alt: "An outdoor concert at sunset" },
];

export default function Destination() {
  const [active, setActive] = useState(0);
  return (
    <aside className={styles.destination} aria-label="Explore Pondicherry">
      <img className={styles.scene} src={scenes[active].image} alt={scenes[active].alt} />
      <div className={styles.caption}>
        <p className={styles.location}>Vascco &nbsp; / &nbsp; Travel &amp; lifestyle</p>
        <p className={styles.headline}>Explore<br /><em>Pondicherry</em></p>
        <p className={styles.summary}>Your guide to stays, dining, events, and shopping.</p>
      </div>
      <div className={styles.gallery} role="group" aria-label="Choose a photo">
        {scenes.map((scene,index)=>(
          <button type="button" key={scene.title} aria-pressed={index===active}
            aria-label={scene.title} onClick={()=>setActive(index)}>
            <img src={scene.image} alt="" />
          </button>
        ))}
      </div>
    </aside>
  );
}
