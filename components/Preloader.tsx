"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import styles from "./Preloader.module.css";

/** Paper preloader with a progress line; wipes upward when done, then fires `vascco:loaded`. */
export default function Preloader({ home = false }: { home?: boolean }) {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 300 : 1800;
    const start = performance.now();
    let raf = 0;
    let finishTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;
    const finish = () => {
      clearTimeout(safety);
      clearTimeout(finishTimer);
      cancelAnimationFrame(raf);
      setDone(true);
      document.documentElement.classList.remove("is-loading");
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
      window.dispatchEvent(new Event("vascco:loaded"));
      hideTimer = setTimeout(() => setGone(true), reduced ? 200 : 1000);
    };
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else finishTimer = setTimeout(finish, 250);
    };
    raf = requestAnimationFrame(tick);
    // Never trap visitors behind the loader.
    const safety = setTimeout(finish, 6000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      clearTimeout(finishTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (gone) return null;
  if (home) return (
    <div className={`preloader ${styles.pondy}${done ? " done" : ""}`} role="status" aria-label="Loading Vascco">
      <div className={styles.labels}><span>Pondicherry</span><span>Stay · Dine · Discover</span></div>
      <div className={styles.arch} aria-hidden />
      <div className={styles.content}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/vascco%20logo.png" alt="Vascco — Travel & Lifestyle Inspired" width={1000} height={314} />
        <p>Explore Pondy,<br /><em>one street at a time.</em></p>
        <div className={styles.track} aria-hidden><i style={{ width: `${pct}%` }} /></div>
        Finding places to stay <span aria-hidden>{pct}%</span>
      </div>
      <svg className={styles.waves} viewBox="0 0 1440 82" preserveAspectRatio="none" aria-hidden>
        <path fill="#cac9e0" d="M0 19q180-37 360 0t360 0 360 0 360 0V82H0Z" />
        <path fill="currentColor" d="M0 45q180-28 360 0t360 0 360 0 360 0V82H0Z" />
      </svg>
    </div>
  );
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
