"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Lines = ({ lines, accentLast = false }: { lines: string[]; accentLast?: boolean }) => (
  <>
    {lines.map((l, i) => (
      <span className="line-mask" key={l + i}>
        <span className={`line-inner${accentLast && i === lines.length - 1 ? " accent" : ""}`}>{l}</span>
      </span>
    ))}
  </>
);

/** Abstract architectural artwork used in place of project photos. Swap for <img> when you have real images. */
function Art({ tone, i }: { tone: string; i: number }) {
  const v = [
    "M60 420 V180 H260 V420 M100 220 H220 M100 280 H220 M100 340 H220 M20 420 H360 M260 300 H340 V420",
    "M40 420 V120 H320 V420 M40 200 H320 M40 280 H320 M40 360 H320 M120 120 V420 M200 120 V420 M280 120 V420",
    "M40 420 H340 M60 420 V260 L190 160 L320 260 V420 M150 420 V330 H230 V420 M90 290 H140 V330 H90 Z",
    "M30 420 H350 M70 420 V230 H310 V420 M70 230 L190 150 L310 230 M150 420 V320 H230 V420 M30 230 H350",
  ][i % 4];
  return (
    <svg className="art" viewBox="0 0 380 475" preserveAspectRatio="xMidYMid slice" style={{ background: tone }} aria-hidden>
      <defs>
        <pattern id={`g${i}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0 H0 V20" fill="none" stroke="#ffffff70" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="475" fill={`url(#g${i})`} />
      <path d={v} fill="none" stroke="#20315a" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="310" cy="90" r="26" fill="none" stroke="#ff4d00" strokeWidth="1.6" />
    </svg>
  );
}

export default function Sections() {
  const root = useRef<HTMLElement>(null);
  const [sent, setSent] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Masked line reveals for every heading block
        q("[data-reveal='lines']").forEach((el: Element) => {
          gsap.from(el.querySelectorAll(".line-inner"), {
            yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 85%" },
          });
        });
        // Fade-up
        q("[data-reveal='fade']").forEach((el: Element) => {
          gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
        // Lines that draw from the left
        q("[data-reveal='rule']").forEach((el: Element) => {
          gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 90%" } });
        });

        // About statement: words light up as you scroll
        gsap.to(q(".statement .w"), {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: q(".statement")[0], start: "top 80%", end: "bottom 45%", scrub: true },
        });

        // Counters
        q(".stats .num b").forEach((el: Element) => {
          const target = Number((el as HTMLElement).dataset.to);
          const o = { v: 0 };
          gsap.to(o, {
            v: target, duration: 2, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            onUpdate: () => { el.textContent = String(Math.round(o.v)); },
          });
        });

        // Services rows slide in
        gsap.from(q(".service"), {
          y: 60, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: q(".services-list")[0], start: "top 80%" },
        });

        // Horizontal pinned process
        const track = q(".process-track")[0] as HTMLElement;
        const pin = q(".process-pin")[0] as HTMLElement;
        if (track && pin) {
          const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
          gsap.to(track, {
            x: () => -dist(), ease: "none",
            scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
          });
        }

        // Projects: clip-path wipe + inner parallax
        q(".project").forEach((p: Element) => {
          const frame = p.querySelector(".frame");
          const art = p.querySelector(".art");
          gsap.to(frame, { clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: p, start: "top 85%" } });
          gsap.fromTo(art, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // Footer wordmark letters rise
        gsap.from(q(".giant span"), {
          yPercent: 100, duration: 1.2, ease: "expo.out", stagger: 0.05,
          scrollTrigger: { trigger: q(".giant")[0], start: "top 95%" },
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(q(".frame"), { clipPath: "inset(0% 0 0 0)" });
        gsap.set(q(".statement .w"), { opacity: 1 });
        q(".stats .num b").forEach((el: Element) => { el.textContent = (el as HTMLElement).dataset.to!; });
      });
    },
    { scope: root }
  );

  const c = site.contact;

  return (
    <main ref={root}>
      {/* HERO */}
      <section className="hero wrap grid-bg">
        <p className="eyebrow" data-reveal="fade"><b>●</b> {site.hero.eyebrow}</p>
        <h2 className="display" data-reveal="lines" style={{ marginTop: 28 }}>
          <Lines lines={site.hero.title} accentLast />
        </h2>
        <div className="hero-foot">
          <p data-reveal="fade">{site.hero.text}</p>
          <div className="right" data-reveal="fade">
            <a href={site.hero.cta.href} className="btn">{site.hero.cta.label} <span className="arrow">→</span></a>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {[...site.marquee, ...site.marquee, ...site.marquee, ...site.marquee].map((m, i) => <span key={i}>{m}</span>)}
        </div>
      </div>

      {/* ABOUT */}
      <section className="block wrap about" id="about">
        <div className="sec-head">
          <p className="eyebrow" data-reveal="fade"><b>01</b> — {site.about.label}</p>
          <p className="statement display">
            {site.about.statement.split(" ").map((w, i) => <span className="w" key={i}>{w} </span>)}
          </p>
        </div>
        <div className="points">
          {site.about.points.map((p) => (
            <div key={p.title} data-reveal="fade">
              <h4>{p.title}</h4>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section className="stats" aria-label="Key figures">
        {site.stats.map((s) => (
          <div key={s.label}>
            <div className="num"><b data-to={s.value}>0</b><sup>{s.suffix}</sup></div>
            <p>{s.label}</p>
          </div>
        ))}
      </section>

      {/* SERVICES */}
      <section className="block wrap" id="services">
        <div className="sec-head">
          <p className="eyebrow" data-reveal="fade"><b>02</b> — Services</p>
          <h3 className="display" data-reveal="lines"><Lines lines={["What we do,", "end to end."]} /></h3>
        </div>
        <div className="services-list">
          {site.services.map((s) => (
            <a href="#contact" className="service" key={s.no}>
              <span className="no">{s.no}</span>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
              <span className="plus">+</span>
            </a>
          ))}
        </div>
      </section>

      {/* PROCESS — horizontal scroll */}
      <section className="process" id="process">
        <div className="process-pin">
          <div className="process-head">
            <h3 className="display" data-reveal="lines"><Lines lines={["How we work"]} /></h3>
            <p className="eyebrow"><b>03</b> — Process · scroll →</p>
          </div>
          <div className="process-track">
            {site.process.map((p) => (
              <article className="process-card" key={p.no}>
                <i className="corner" aria-hidden />
                <span className="big">{p.no}</span>
                <div>
                  <h4>{p.title}</h4>
                  <p>{p.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="block wrap" id="projects">
        <div className="sec-head">
          <p className="eyebrow" data-reveal="fade"><b>04</b> — Selected work</p>
          <h3 className="display" data-reveal="lines"><Lines lines={["Spaces we’ve", "brought to life."]} /></h3>
        </div>
        <div className="projects-grid">
          {site.projects.map((p, i) => (
            <article className="project" key={p.title}>
              <div className="frame">
                <Art tone={p.tone} i={i} />
                <span className="view">View</span>
              </div>
              <div className="meta">
                <h4>{p.title}</h4>
                <span>{p.type} · {p.year}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="block wrap contact" id="contact">
        <p className="eyebrow" data-reveal="fade"><b style={{ color: "var(--accent)" }}>05</b> — Contact</p>
        <h3 className="display" data-reveal="lines" style={{ marginTop: 24 }}><Lines lines={c.title} accentLast /></h3>
        <div className="contact-grid">
          <div className="contact-info" data-reveal="fade">
            <p>{c.text}</p>
            <dl>
              <div><dt>Email</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></div>
              <div><dt>Phone</dt><dd><a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></dd></div>
              <div><dt>Office</dt><dd>{c.address}</dd></div>
            </dl>
          </div>
          <form
            className="enquiry"
            data-reveal="fade"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const body = `Name: ${f.get("name")}\nPhone: ${f.get("phone")}\n\n${f.get("message")}`;
              window.location.href = `mailto:${c.email}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(body)}`;
              setSent(true);
            }}
          >
            <label>Name<input name="name" required autoComplete="name" /></label>
            <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
            <label>Tell us about your project<textarea name="message" rows={3} required /></label>
            <button className="btn" type="submit">Send enquiry <span className="arrow">→</span></button>
            {sent && <p className="sent">Your email app should open with the message ready to send.</p>}
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer wrap">
        <a href="#top" className="footer-logo" aria-label="Vascco — back to top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/vascco%20logo.png" alt="Vascco — Travel & Lifestyle Inspired" width={1000} height={314} />
        </a>
        <div className="footer-top">
          <span>{site.footer.line}</span>
          <nav aria-label="Footer">{site.nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}</nav>
          <div className="socials">{c.socials.map((s) => <a key={s.label} href={s.href}>{s.label}</a>)}</div>
        </div>
        <div className="giant" aria-label="Vascco">
          {"vascco".split("").map((ch, i) => <span key={i}>{ch}</span>)}<span><i>.</i></span>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Vascco. All rights reserved.</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}
