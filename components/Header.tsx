"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

/** Fixed header: hides on scroll down, returns on scroll up; circular clip-path mobile menu. */
export default function Header({ home = true, sample = false }: { home?: boolean; sample?: boolean }) {
  const link = (href: string) => !sample && href.startsWith("#") ? "/sample" + href : href;
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 300);
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
  }, [open]);

  return (
    <>
      <header className={`header${scrolled ? " scrolled" : ""}${hidden && !open ? " hidden" : ""}`}>
        <a href={home ? "#top" : "/"} className="brand" aria-label="Vascco home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/vascco%20logo.png" alt="Vascco — Travel & Lifestyle Inspired" width={1000} height={314} />
        </a>
        <nav aria-label="Main">
          {site.nav.map((n) => <a key={n.href} href={link(n.href)}>{n.label}</a>)}
        </nav>
        <a href={link(site.hero.cta.href)} className="btn">{site.hero.cta.label} <span className="arrow">→</span></a>
        <button className="menu-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </header>
      <div className="menu-panel" aria-hidden={!open} inert={!open}>
        {site.nav.map((n, i) => (
          <a key={n.href} href={link(n.href)} onClick={() => setOpen(false)}>
            <span style={{ transitionDelay: open ? `${0.25 + i * 0.07}s` : "0s" }}>{n.label}</span>
          </a>
        ))}
      </div>
    </>
  );
}
