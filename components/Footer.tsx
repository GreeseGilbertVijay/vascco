"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Footer({ sample = false }: { sample?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = gsap.utils.selector(root);
    // Footer wordmark letters rise
    gsap.from(q(".giant span"), {
      yPercent: 100, duration: 1.2, ease: "expo.out", stagger: 0.05,
      scrollTrigger: { trigger: q(".giant")[0], start: "top 95%" },
    });
  }, { scope: root });

  return (
    <footer ref={root} className="footer wrap">
      <a href="#top" className="footer-logo" aria-label="Vascco — back to top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/vascco%20logo.png" alt="Vascco — Travel & Lifestyle Inspired" width={1000} height={314} />
      </a>
      <div className="footer-top">
        <span>{site.footer.line}</span>
        <nav aria-label="Footer">{site.nav.map((n) => <a key={n.href} href={!sample && n.href.startsWith("#") ? "/sample" + n.href : n.href}>{n.label}</a>)}</nav>
        <div className="socials">{site.contact.socials.map((s) => <a key={s.label} href={s.href}>{s.label}</a>)}</div>
      </div>
      <div className="giant" aria-label="Vascco">
        {"vascco".split("").map((ch, i) => <span key={i}>{ch}</span>)}<span><i>.</i></span>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Vascco. All rights reserved.</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
