"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Clients.module.css";

const logos = [
  ["Anandha-Inn", "Anandha Inn"], ["anokhi-logos", "Anokhi"], ["AUMITY", "Aumity"],
  ["Aventure", "Aventure"], ["Coromandel", "Coromandel"], ["FlamingDragons", "Flaming Dragons"],
  ["GrandEurope", "Grand Hotel D’Europe"], ["Kamatchi", "Kamatchi"], ["KUN", "KUN"],
  ["KUNSODA", "KUN Soda"], ["LeroyalParj", "Le Royal Park"], ["MaisonPerumal", "Maison Perumal"],
  ["Mercedes-Benz", "Mercedes-Benz"], ["PYCafe", "PY Cafe"], ["Radisson", "Radisson"],
  ["RedEarth", "Red Earth"], ["ResidencyTowers", "The Residency Towers"], ["RKN", "RKN"],
  ["Sandunes", "Sandunes"], ["SKOL", "SKOL"], ["Sundaram-Motors", "Sundaram Motors"],
];

function advance(track: HTMLDivElement, distance: number) {
  const width = track.children[logos.length].getBoundingClientRect().left
    - track.children[0].getBoundingClientRect().left;
  if (!width) return;
  track.scrollLeft = ((track.scrollLeft + distance) % width + width) % width;
}

export default function Clients() {
  const track = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(track.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    let frame: number;
    let previous = performance.now();
    let remainder = 0;
    function tick(now: number) {
      remainder += Math.min(64, now - previous) * 0.045;
      previous = now;
      const pixels = Math.floor(remainder);
      if (pixels && track.current) advance(track.current, pixels);
      remainder -= pixels;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible]);

  return <section className={styles.clients} aria-labelledby="clients-heading" aria-roledescription="carousel">
    <h2 className="display" id="clients-heading">Our Clients</h2>
    <div className={styles.track} ref={track}
      tabIndex={0} role="group" aria-label="Client logos">
      {[...logos, ...logos].map(([file, name], index) =>
        <img key={index} aria-hidden={index >= logos.length} src={"/logos/"+file+".jpg"} alt={name} width={260} height={130} loading="lazy" draggable={false}/>
      )}
    </div>
  </section>;
}
