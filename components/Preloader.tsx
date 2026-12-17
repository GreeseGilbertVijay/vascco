"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

/** Paper preloader with a progress line; wipes upward when done, then fires `vascco:loaded`. */
export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 300 : 1800;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else
        setTimeout(() => {
          setDone(true);
          document.documentElement.classList.remove("is-loading");
          const target = document.getElementById(window.location.hash.slice(1));
          if (target) target.scrollIntoView();
          else window.scrollTo(0, 0);
          window.dispatchEvent(new Event("vascco:loaded"));
          setTimeout(() => setGone(true), reduced ? 200 : 1000);
        }, 250);
    };
    raf = requestAnimationFrame(tick);
    // Never trap visitors behind the loader.
    const safety = setTimeout(() => document.documentElement.classList.remove("is-loading"), 6000);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); };
  }, []);

  if (gone) return null;
  return (
    <div className={`preloader grid-bg${done ? " done" : ""}`} role="status" aria-live="polite" aria-label="Loading Vascco">
      <div className="guide" style={{ left: "calc(50% - 230px)" }} aria-hidden />
      <div className="guide" style={{ left: "calc(50% + 230px)" }} aria-hidden />
      <div className="row top"><span>{site.name}</span><span>Design · Build · Deliver</span></div>
      <div className="center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo" src="/vascco%20logo.png" alt="Vascco — Travel & Lifestyle Inspired" width={1000} height={314} />
        <p className="copy">{site.tagline[0]}<br /><span>{site.tagline[1]}</span></p>
        <div className="bar" aria-hidden><i style={{ width: `${pct}%` }} /></div>
        <div className="pct">{pct}%</div>
      </div>
      <div className="row bottom" aria-hidden><span>{site.footer.line}</span><span>Est. quality</span></div>
    </div>
  );
}
