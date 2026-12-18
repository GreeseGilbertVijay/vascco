"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const socialIcons: Record<string, React.ReactNode> = {
  YouTube: <path fillRule="evenodd" d="M12 4C2 4 1 4 1 12s1 8 11 8 11 0 11-8-1-8-11-8ZM10 8.5v7l6-3.5Z" />,
  Instagram: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="6" />
        <circle cx="12" cy="12" r="4.5" />
      </g>
      <circle cx="18" cy="6" r="1.3" />
    </>
  ),
  "X (Twitter)": <path fillRule="evenodd" d="M2 2h6l5.3 7.1L19.5 2H22l-7.5 8.6L23 22h-6l-5.8-7.8L4.4 22H2l8-9.3ZM5.5 3.8l12.4 16.4h1.6L7.1 3.8Z" />,
  Facebook: <path d="M14 23V13h3.4l.6-4h-4V7c0-1.5.5-2 2.2-2H18V1.4A22 22 0 0 0 14.5 1C11 1 9.5 3.2 9.5 6.6V9H6v4h3.5v10Z" />,
};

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
        <div className="socials">
          {site.contact.socials.map(({ label, href }) => (
            <a key={label} href={href}>
              {socialIcons[label] && (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  {socialIcons[label]}
                </svg>
              )}
              {label}
            </a>
          ))}
        </div>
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
