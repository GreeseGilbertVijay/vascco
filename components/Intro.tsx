"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { SCENES, SceneDefs } from "./scenes";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll story: a tall section with a sticky viewport. Scrolling scrubs one
 * GSAP timeline through seven illustrated scenes — each one draws itself in,
 * plays its own scroll-driven action, then crossfades into the next.
 */
export default function Intro() {
  const root = useRef<HTMLElement>(null);
  const scenes = site.intro.scenes;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const sceneEls = q(".scene") as unknown as SVGGElement[];
      const caps = q(".cap") as HTMLElement[];
      const navItems = q(".scene-nav button") as HTMLElement[];
      const inScene = (i: number, sel: string) => sceneEls[i].querySelectorAll(sel);
      const act = (i: number, name: string) => sceneEls[i].querySelectorAll(`[data-act='${name}']`);

      gsap.set(sceneEls, { autoAlpha: 0 });
      gsap.set(sceneEls[0], { autoAlpha: 1 });
      gsap.set(q(".scene .ln"), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(q(".scene .fl"), { opacity: 0 });
      gsap.set(caps, { autoAlpha: 0 });
      gsap.set(q(".cap .line-inner"), { yPercent: 110 });
      gsap.set(q(".cap p, .cap .cap-num"), { opacity: 0, y: 20 });
      gsap.set(act(1, "wine"), { scaleY: 0, transformOrigin: "50% 100%" });

      const capIn = (tl: gsap.core.Timeline, i: number, at: string | number) => {
        tl.set(caps[i], { autoAlpha: 1 }, at)
          .to(caps[i].querySelectorAll(".line-inner"), { yPercent: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, at)
          .to(caps[i].querySelectorAll("p, .cap-num"), { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "<+0.15");
      };
      const capOut = (tl: gsap.core.Timeline, i: number, at: string | number) => {
        tl.to(caps[i].querySelectorAll(".line-inner"), { yPercent: -110, duration: 0.4, stagger: 0.05, ease: "power2.in" }, at)
          .to(caps[i].querySelectorAll("p, .cap-num"), { opacity: 0, y: -16, duration: 0.3 }, at)
          .set(caps[i], { autoAlpha: 0 });
      };
      const drawIn = (tl: gsap.core.Timeline, i: number, at: string | number) => {
        tl.to(inScene(i, ".ln"), { strokeDashoffset: 0, duration: 1.1, stagger: { amount: 0.7 }, ease: "power1.inOut" }, at)
          .to(inScene(i, ".fl"), { opacity: 1, duration: 0.6, stagger: { amount: 0.4 } }, typeof at === "number" ? at + 0.5 : `${at}+=0.5`);
      };

      // Scene 1 builds itself once the preloader lifts (not scroll-bound).
      const intro = gsap.timeline({ paused: true });
      drawIn(intro, 0, 0);
      capIn(intro, 0, 0.6);
      intro.to(q(".intro-ui"), { opacity: 1, duration: 0.6 }, 0.8);
      const start = () => intro.play();
      addEventListener("vascco:loaded", start, { once: true });

      // Scene-specific scroll actions.
      const actions: ((tl: gsap.core.Timeline, at: string) => void)[] = [
        (tl, at) => { tl.fromTo(sceneEls[0], { scale: 1 }, { scale: 1.06, svgOrigin: "800 450", smoothOrigin: false, duration: 1.6 }, at); },
        (tl, at) => {
          tl.to(act(1, "wine"), { scaleY: 1, duration: 1, stagger: 0.25, ease: "power1.inOut" }, at)
            .to(act(1, "glassA"), { x: 34, rotation: 8, svgOrigin: "740 638", smoothOrigin: false, duration: 0.6 }, `${at}+=0.9`)
            .to(act(1, "glassB"), { x: -34, rotation: -8, svgOrigin: "880 638", smoothOrigin: false, duration: 0.6 }, "<")
            .to(act(1, "cloche"), { y: -90, rotation: -12, svgOrigin: "1225 632", smoothOrigin: false, duration: 0.8 }, `${at}+=0.5`);
        },
        (tl, at) => {
          tl.fromTo(act(2, "turtle"), { x: -200 }, { x: 1700, duration: 2.6 }, at)
            .fromTo(act(2, "divers"), { x: -560, y: -40 }, { x: 760, y: 60, duration: 2.6, ease: "none" }, at);
        },
        (tl, at) => {
          tl.fromTo(act(3, "couple"), { x: 0, scale: 1 }, { x: 640, scale: 0.72, svgOrigin: "260 760", smoothOrigin: false, duration: 2.2 }, at)
            .to(act(3, "step"), { opacity: 0.85, duration: 0.1, stagger: 0.12 }, at)
            .to(act(3, "sun"), { y: 60, duration: 2.2 }, at);
        },
        (tl, at) => {
          tl.to(act(4, "sunset"), { y: 70, duration: 2 }, at)
            .to(act(4, "win"), { opacity: 1, duration: 0.2, stagger: 0.15 }, `${at}+=0.4`);
        },
        (tl, at) => { tl.fromTo(act(5, "horse"), { x: -400 }, { x: 2000, duration: 2.8 }, at); },
        (tl, at) => { tl.fromTo(act(6, "swimmer"), { x: 0 }, { x: 900, duration: 2.2 }, at); },
      ];

      const tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });
      const labels: number[] = [];
      sceneEls.forEach((el, i) => {
        const at = `s${i}`;
        tl.addLabel(at, i === 0 ? 0 : tl.duration() - 0.3);
        labels.push(tl.labels[at]);
        if (i > 0) {
          capOut(tl, i - 1, `${at}-=0.4`);
          tl.to(sceneEls[i - 1], { autoAlpha: 0, duration: 0.7 }, `${at}+=0.2`);
          tl.to(el, { autoAlpha: 1, duration: 0.6 }, at);
          if (i === 2) tl.fromTo(el, { y: 900 }, { y: 0, duration: 1, ease: "power2.out" }, at); // dive below the surface
          else tl.fromTo(el, { scale: 1.12 }, { scale: 1, svgOrigin: "800 450", smoothOrigin: false, duration: 1.3, ease: "power2.out" }, at);
          drawIn(tl, i, `${at}+=0.1`);
          capIn(tl, i, `${at}+=0.5`);
        }
        actions[i](tl, `${at}+=${i === 0 ? 0 : 0.6}`);
        tl.to({}, { duration: 0.5 }); // hold
      });
      capOut(tl, scenes.length - 1, tl.duration() - 0.2);
      tl.to(q(".intro-ui"), { opacity: 0, duration: 0.4 }, "<");

      let active = -1;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8,
        animation: tl,
        onUpdate: (self) => {
          gsap.set(q(".intro-progress i"), { scaleX: self.progress });
          const t = self.progress * tl.duration();
          let a = 0;
          labels.forEach((l, i) => { if (t >= l - 0.1) a = i; });
          if (a !== active) {
            active = a;
            navItems.forEach((b, i) => b.classList.toggle("on", i === a));
          }
        },
      });
      navItems[0]?.classList.add("on");

      // Jump to a scene from the side nav
      const onNav = (e: Event) => {
        const i = Number((e.currentTarget as HTMLElement).dataset.i);
        const y = i === 0 ? 0 : st.start + ((labels[i] + 1.4) / tl.duration()) * (st.end - st.start);
        if (window.__lenis) window.__lenis.scrollTo(y, { duration: 2 });
        else window.scrollTo({ top: y, behavior: "smooth" });
      };
      navItems.forEach((b) => b.addEventListener("click", onNav));

      return () => {
        removeEventListener("vascco:loaded", start);
        navItems.forEach((b) => b.removeEventListener("click", onNav));
      };
    },
    { scope: root }
  );

  return (
    <section ref={root} className="intro" id="top" aria-label="Experiences — scroll to explore">
      <div className="intro-sticky">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <SceneDefs />
          {SCENES.map((Scene, i) => <Scene key={i} />)}
        </svg>
        <div className="intro-shade" aria-hidden />

        <div className="caps">
          {scenes.map((s, i) => (
            <div className="cap" key={s.nav}>
              <span className="cap-num">{String(i + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}</span>
              <h2 className="display">
                {s.title.map((l) => <span className="line-mask" key={l}><span className="line-inner">{l}</span></span>)}
              </h2>
              <p>{s.text}</p>
            </div>
          ))}
        </div>

        <div className="intro-ui">
          <nav className="scene-nav" aria-label="Experiences">
            {scenes.map((s, i) => (
              <button key={s.nav} data-i={i} type="button"><i />{s.nav}</button>
            ))}
          </nav>
          <span className="kicker">{site.intro.kicker} ↓</span>
        </div>
        <div className="intro-progress" aria-hidden><i /></div>
      </div>
    </section>
  );
}
