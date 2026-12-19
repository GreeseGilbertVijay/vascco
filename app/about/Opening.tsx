"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { site } from "@/content/site";
import styles from "./opening.module.css";

const chapters = [
  ...site.intro.scenes,
  { nav: "Lighthouse", text: "Stand on the sand beneath the lighthouse as its beam sweeps across the waves." },
];
const last = chapters.length - 1;
const captions = chapters.map(chapter => chapter.text as string);
captions[0] = "Look back from the water at the balconies facing the beach.";
captions[1] = "Raise a glass over a candlelit dinner in the hotel restaurant.";
captions[2] = "Scuba dive through shafts of light and follow the fish beneath the waves.";
captions[4] = "Join the crowd on the club dance floor as the DJ takes over for the night.";
captions[6] = "Watch the floats drift across the pool as ripples catch the afternoon light.";


export default function Opening({ withPreloader = false }: { withPreloader?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!withPreloader) document.documentElement.classList.remove("is-loading");
    const surface = canvas.current!;
    const section = track.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let coast: ReturnType<typeof import("./coast").createCoast> | undefined;
    let target = 0, position = 0, previous = 0, time = 0;
    function paint() {
      if (disposed || !bar.current) return;
      const chapter = Math.round(position);
      setIndex(chapter);
      bar.current.style.transform = `scaleX(${position / last})`;
      coast?.draw(reduced.matches ? chapter : position, time);
    }
    function tick(now: number) {
      const dt = Math.min(.08, now - previous);
      if (dt < 1/32 || document.hidden || reduced.matches) return;
      previous = now;
      time += dt;
      position += (target-position)*(1-Math.exp(-12*dt));
      if (Math.abs(target-position) < .001) position = target;
      paint();
    }
    function update() {
      const rect = section.getBoundingClientRect();
      const progress = gsap.utils.clamp(0,1,-rect.top / Math.max(1,rect.height-innerHeight));
      target = gsap.utils.clamp(0,last,progress*chapters.length-.5);
      if (reduced.matches || !coast) {
        position = target;
        paint();
      }
    }
    function resize() {
      update();
      position = target;
      paint();
    }
    function fallback() {
      if (disposed) return;
      gsap.ticker.remove(tick);
      coast?.dispose();
      coast = undefined;
      setFailed(true);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    window.addEventListener("scroll", update, {passive:true});
    reduced.addEventListener("change", resize);

    import("./coast").then(({createCoast}) => {
      if (disposed) return;
      coast = createCoast(surface);
      resize();
      gsap.ticker.add(tick);
    }).catch(fallback);
    return () => {
      disposed = true;
      observer.disconnect();
      gsap.ticker.remove(tick);
      reduced.removeEventListener("change", resize);

      window.removeEventListener("scroll", update);
      coast?.dispose();
    };
  }, [withPreloader]);

  function goTo(i: number) {
    const section = track.current!;
    window.scrollTo({
      top: section.offsetTop + (section.offsetHeight-innerHeight)*(i+.5)/chapters.length,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <main id="top" ref={track} className={styles.track} aria-label={site.about.label}>
      <div className={styles.stage} data-side={index % 2 ? "right" : "left"}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className={styles.copy} data-failed={failed}>
          <div className={styles.eyebrow}>About Vascco &nbsp; / &nbsp; 0{index+1} of 0{chapters.length}</div>
          <div key={index} className={styles.caption}>
            <h1>{chapters[index].nav}</h1>
            <p>{captions[index]}</p>
          </div>
        </div>
        <div className={styles.controls}>
          <span>Scroll to explore ↓</span>
          <nav aria-label="Experiences">
            {chapters.map(({nav},i)=>(
              <button key={nav} aria-label={nav} title={nav} aria-current={index===i ? "step" : undefined}
                onClick={()=>goTo(i)} />
            ))}
          </nav>
        </div>
        <div className={styles.progress}><div ref={bar} /></div>
      </div>
    </main>
  );
}




