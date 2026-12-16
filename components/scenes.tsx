/**
 * Seven line-art scenes for the scroll story (viewBox 0 0 1600 900).
 *  .ln  → stroke that "draws in" on scroll
 *  .fl  → fill / detail that fades in after the lines
 *  CSS classes (sway, swim, bubble …) → ambient loops defined in globals.css
 *  data-act → hooks for the scene's scroll-driven action in Intro.tsx
 */
import type { CSSProperties, ReactNode } from "react";

/** Deterministic pseudo-random so server and client render identically. */
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
};

type LP = { d: string; c?: string; w?: number; style?: CSSProperties };
const L = ({ d, c = "", w, style }: LP) => (
  <path className={`ln ${c}`} d={d} pathLength={1} style={w ? { strokeWidth: w, ...style } : style} />
);
const Loop = ({ cls, delay = 0, dur, children, style }: { cls: string; delay?: number; dur?: number; children: ReactNode; style?: CSSProperties }) => (
  <g className={cls} style={{ animationDelay: `${delay}s`, ...(dur ? { animationDuration: `${dur}s` } : {}), ...style }}>{children}</g>
);

function Palm({ x, y, s = 1, flip = false, fill = "none" }: { x: number; y: number; s?: number; flip?: boolean; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Loop cls="sway" delay={-(x % 4)}>
        <L d="M0 0 C12 -80 -8 -160 22 -240" w={6} />
        <L d="M22 -240 C60 -272 112 -262 142 -218" w={3} />
        <L d="M22 -240 C52 -232 82 -204 92 -160" w={3} />
        <L d="M22 -240 C-18 -272 -70 -262 -102 -224" w={3} />
        <L d="M22 -240 C-8 -226 -40 -200 -50 -164" w={3} />
        <L d="M22 -240 C34 -290 12 -322 -20 -334" w={3} />
        <circle className="fl" cx="14" cy="-228" r="8" fill={fill} />
        <circle className="fl" cx="30" cy="-226" r="8" fill={fill} />
      </Loop>
    </g>
  );
}

const waveD = (y: number, amp: number, period = 200, from = -400, to = 2200) => {
  let d = `M${from} ${y}`;
  for (let x = from; x < to; x += period) d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`;
  return d;
};

/* ───────────── 1. PARTY & EVENTS ───────────── */
export function Party() {
  const bulbs: [number, number][] = [];
  const seg = (p0: number[], c: number[], p1: number[]) => {
    for (let k = 1; k < 8; k++) {
      const t = k / 8, u = 1 - t;
      bulbs.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
    }
  };
  seg([0, 70], [400, 230], [800, 90]);
  seg([800, 90], [1200, 230], [1600, 70]);
  const colors = ["#ff4d9d", "#ffc44d", "#5ce1ff", "#b78cff", "#ff7a59"];
  const dancers = [600, 700, 860, 980, 1110, 1240, 1370, 1490];

  return (
    <g className="scene sc-party">
      <rect width="1600" height="900" fill="url(#gParty)" />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} className="twinkle" cx={rnd(i) * 1600} cy={rnd(i, 2) * 380} r={rnd(i, 3) * 1.8 + 0.6} fill="#fff" style={{ animationDelay: `${-rnd(i, 4) * 3}s` }} />
      ))}
      {/* spotlight beams */}
      {[
        { o: "270px -20px", p: "250,-20 290,-20 760,760 470,760", f: "url(#beamPink)", d: 0 },
        { o: "1330px -20px", p: "1310,-20 1350,-20 1130,760 840,760", f: "url(#beamBlue)", d: -2 },
        { o: "800px 150px", p: "790,150 810,150 1000,760 600,760", f: "url(#beamGold)", d: -1 },
      ].map((b, i) => (
        <polygon key={i} className="fl beam" points={b.p} fill={b.f} style={{ transformOrigin: b.o, animationDelay: `${b.d}s` }} />
      ))}
      <L d="M0 70 Q400 230 800 90 Q1200 230 1600 70" />
      {bulbs.map(([x, y], i) => (
        <circle key={i} className="fl twinkle" cx={x} cy={y + 10} r="7" fill={colors[i % colors.length]} style={{ animationDelay: `${-i * 0.37}s` }} />
      ))}
      {/* disco ball */}
      <L d="M800 0 V108" />
      <circle className="fl" cx="800" cy="150" r="42" fill="url(#gDisco)" />
      <Loop cls="spin-slow" style={{ transformOrigin: "800px 150px" }}>
        <circle className="ln" cx="800" cy="150" r="42" pathLength={1} />
        <L d="M758 150 H842 M764 130 H836 M764 170 H836 M800 108 C775 125 775 175 800 192 M800 108 C825 125 825 175 800 192" w={1} />
      </Loop>
      {[[700, 220], [910, 250], [640, 330], [960, 380], [820, 300]].map(([x, y], i) => (
        <path key={i} className="fl twinkle" d={`M${x} ${y - 10} L${x + 3} ${y - 3} L${x + 10} ${y} L${x + 3} ${y + 3} L${x} ${y + 10} L${x - 3} ${y + 3} L${x - 10} ${y} L${x - 3} ${y - 3} Z`} fill="#fff" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
      {/* stage + DJ */}
      <L d="M440 760 V700 H1160 V760" />
      <L d="M0 760 H1600" />
      <L d="M690 700 V620 H910 V700" />
      <circle className="ln" cx="735" cy="662" r="20" pathLength={1} />
      <circle className="ln" cx="865" cy="662" r="20" pathLength={1} />
      <circle className="fl pulse" cx="735" cy="662" r="7" fill="#ff4d9d" />
      <circle className="fl pulse" cx="865" cy="662" r="7" fill="#5ce1ff" style={{ animationDelay: "-.3s" }} />
      <Loop cls="dance" dur={0.9}>
        <circle className="ln" cx="800" cy="560" r="15" pathLength={1} />
        <L d="M786 556 Q800 535 814 556 M800 575 V620 M800 588 L835 562 L845 538 M800 590 L770 612" />
      </Loop>
      <Palm x={110} y={760} s={1.1} />
      <Palm x={1500} y={760} s={1} flip />
      {/* crowd */}
      {dancers.map((x, i) => (
        <g key={x} transform={`translate(${x} 900) scale(${1.15 + rnd(i, 7) * 0.2})`}>
          <Loop cls="dance" delay={-rnd(i, 5)} dur={0.7 + rnd(i, 6) * 0.4}>
            <circle className="ln" cx="0" cy="-122" r="14" pathLength={1} />
            <L d={`M0 -108 V-50 M0 -50 L-16 0 M0 -50 L16 0 ${i % 2 ? "M0 -94 L-26 -134 M0 -94 L26 -130" : "M0 -94 L-28 -120 M0 -94 L24 -138"}`} />
          </Loop>
        </g>
      ))}
      {/* confetti */}
      {Array.from({ length: 46 }, (_, i) => (
        <rect key={i} className="fl confetti" x={rnd(i, 8) * 1600} y={-30} width="8" height="14" rx="2" fill={colors[i % colors.length]}
          style={{ animationDelay: `${-rnd(i, 9) * 6}s`, animationDuration: `${4 + rnd(i, 10) * 4}s` }} />
      ))}
    </g>
  );
}

/* ───────────── 2. WINE & DINE ───────────── */
function Glass({ x, id, act }: { x: number; id: string; act: string }) {
  const bowl = `M${x - 32} 460 H${x + 32} C${x + 32} 520 ${x + 18} 545 ${x} 545 C${x - 18} 545 ${x - 32} 520 ${x - 32} 460 Z`;
  return (
    <g data-act={act}>
      <clipPath id={id}><path d={bowl} /></clipPath>
      <rect data-act="wine" clipPath={`url(#${id})`} x={x - 34} y="488" width="68" height="60" fill="#9e1238" />
      <L d={bowl} />
      <L d={`M${x} 545 V630 M${x - 26} 638 Q${x} 624 ${x + 26} 638`} />
      <path className="fl" d={`M${x - 22} 470 Q${x - 26} 500 ${x - 14} 525`} stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" />
    </g>
  );
}

export function WineDine() {
  return (
    <g className="scene sc-wine">
      <rect width="1600" height="900" fill="url(#gWine)" />
      {/* window to the sea */}
      <rect className="fl" x="1200" y="120" width="240" height="300" fill="#1b2340" />
      <circle className="fl" cx="1390" cy="190" r="22" fill="#ffe9c4" />
      <path className="fl shimmer" d="M1370 350 H1410 M1380 365 H1400 M1360 380 H1420" stroke="#ffe9c4" strokeWidth="2" />
      <L d="M1200 120 H1440 V420 H1200 Z M1320 120 V420 M1200 330 H1440" />
      {/* pendant lamps */}
      {[400, 800].map((x, i) => (
        <g key={x}>
          <circle className="fl glow" cx={x} cy="250" r="120" fill="url(#gGlow)" style={{ animationDelay: `${-i}s` }} />
          <L d={`M${x} 0 V200 M${x - 40} 240 L${x - 20} 200 H${x + 20} L${x + 40} 240 Z`} />
        </g>
      ))}
      {/* table */}
      <L d="M220 640 H1380 M220 654 H1380 M320 654 V900 M1280 654 V900" w={3} />
      {/* bottle */}
      <path className="fl" d="M580 638 V500 C580 470 592 460 592 440 V380 H608 V440 C608 460 620 470 620 500 V638 Z" fill="#2d0f17" />
      <L d="M580 638 V500 C580 470 592 460 592 440 V380 H608 V440 C608 460 620 470 620 500 V638 Z M580 540 H620 M580 590 H620" />
      <Glass x={740} id="glassA" act="glassA" />
      <Glass x={880} id="glassB" act="glassB" />
      {/* candle */}
      <circle className="fl glow" cx="1020" cy="545" r="70" fill="url(#gGlow)" />
      <L d="M1010 638 V570 H1030 V638" />
      <path className="fl flicker" d="M1020 538 C1010 553 1012 566 1020 568 C1028 566 1030 553 1020 538 Z" fill="#ffb347" />
      {/* plate + cloche */}
      <L d="M1090 636 Q1160 650 1230 636" />
      <g className="fl">
        <circle cx="1140" cy="626" r="10" fill="#e9a25f" /><circle cx="1165" cy="622" r="12" fill="#c8553d" /><circle cx="1185" cy="628" r="8" fill="#8fbf6a" />
      </g>
      <g data-act="cloche">
        <L d="M1095 632 C1095 560 1225 560 1225 632 Z M1160 562 V552" />
        <circle className="fl" cx="1160" cy="548" r="6" fill="#ffe9d6" />
      </g>
      {[1140, 1160, 1180].map((x, i) => (
        <path key={x} className="fl steam" d={`M${x} 600 q-10 -20 0 -40 t0 -40`} stroke="#ffe9d6" strokeOpacity=".5" fill="none" strokeWidth="2" style={{ animationDelay: `${-i * 0.8}s` }} />
      ))}
    </g>
  );
}

/* ───────────── 3. UNDER WATER ───────────── */
function Fish({ x, y, s = 1, flip = false, color, dur, delay }: { x: number; y: number; s?: number; flip?: boolean; color: string; dur: number; delay: number }) {
  return (
    <g transform={`translate(${flip ? 1600 : 0} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Loop cls="swim" dur={dur} delay={delay}>
        <g transform={`translate(${x} 0)`}>
          <path d="M0 0 C20 -18 60 -18 80 0 C60 18 20 18 0 0 Z M0 0 L-22 -14 L-22 14 Z" fill={color} stroke="#04263f" strokeWidth="1.5" />
          <circle cx="62" cy="-4" r="3" fill="#04263f" />
          <path d="M34 -10 Q40 0 34 10" fill="none" stroke="#04263f" strokeWidth="1.5" />
        </g>
      </Loop>
    </g>
  );
}

/** Scuba diver swimming to the right; origin at the chest. */
function Diver({ x, y, s = 1, suit, tank, torch = false, delay = 0 }: { x: number; y: number; s?: number; suit: string; tank: string; torch?: boolean; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Loop cls="bob" delay={delay}>
        {torch && <polygon className="fl torch" points="128,22 520,-60 560,150" fill="url(#gTorch)" />}
        {/* kicking legs + fins (pivot at the hip) */}
        <Loop cls="kick" delay={delay}>
          <path className="fl" d="M-100 -6 L-150 -26 L-146 6 Z" fill="#ff4d00" />
          <L d="M-18 -8 L-60 -14 L-100 -6 M-100 -6 L-150 -26 L-146 6 Z" w={2.5} />
        </Loop>
        <Loop cls="kick" delay={delay - 0.45}>
          <path className="fl" d="M-98 14 L-146 4 L-136 34 Z" fill="#ff4d00" />
          <L d="M-18 4 L-58 12 L-98 14 M-98 14 L-146 4 L-136 34 Z" w={2.5} />
        </Loop>
        {/* body in wetsuit */}
        <path className="fl" d="M74 -20 C40 -28 0 -24 -22 -12 C-28 -2 -20 8 0 10 C30 14 58 10 76 4 Z" fill={suit} />
        <L d="M74 -20 C40 -28 0 -24 -22 -12 C-28 -2 -20 8 0 10 C30 14 58 10 76 4" w={2.5} />
        {/* tank */}
        <rect className="fl" x="-4" y="-44" width="66" height="20" rx="10" fill={tank} />
        <rect className="ln" x="-4" y="-44" width="66" height="20" rx="10" pathLength={1} />
        <L d="M62 -34 H72 M66 -40 V-28 M70 -34 C96 -44 116 -22 106 4" w={1.8} />
        {/* head, mask, regulator */}
        <circle className="fl" cx="92" cy="-8" r="17" fill={suit} />
        <circle className="ln" cx="92" cy="-8" r="17" pathLength={1} />
        <rect className="fl" x="98" y="-18" width="16" height="12" rx="4" fill="#9fe7ff" />
        <rect className="ln" x="98" y="-18" width="16" height="12" rx="4" pathLength={1} />
        <circle className="fl" cx="106" cy="5" r="5" fill="#1a1a1a" />
        {/* arm reaching forward */}
        <L d="M60 -2 L94 20 L126 22" w={2.5} />
        {torch && <rect className="fl" x="118" y="16" width="14" height="10" rx="2" fill="#ffe28a" />}
        {/* exhaled bubbles */}
        {[0, 1, 2, 3, 4].map((k) => (
          <circle key={k} className="fl dbubble" cx={110 + (k % 2) * 6} cy="-4" r={3 + (k % 3) * 2} fill="none" stroke="#d9f6ff" strokeOpacity=".85" strokeWidth="1.5"
            style={{ animationDelay: `${delay - k * 0.55}s` }} />
        ))}
      </Loop>
    </g>
  );
}

export function Underwater() {
  return (
    <g className="scene sc-under">
      <rect width="1600" height="900" fill="url(#gSea)" />
      {[[300, 120], [700, 160], [1080, 130], [1350, 110]].map(([x, w], i) => (
        <polygon key={i} className="fl ray" points={`${x},60 ${x + w},60 ${x + w * 2.2},900 ${x - w},900`} fill="#fff" fillOpacity=".08" style={{ animationDelay: `${-i * 1.3}s` }} />
      ))}
      <Loop cls="wave-x" dur={6}>
        <L d={waveD(60, 14)} w={2} />
      </Loop>
      <Loop cls="wave-x" dur={9}>
        <path className="fl" d={waveD(80, 8)} stroke="#d9f6ff" strokeOpacity=".4" fill="none" />
      </Loop>
      {/* seabed */}
      <path className="fl" d="M0 820 C300 780 500 840 800 810 C1100 780 1300 840 1600 800 V900 H0 Z" fill="#0d3a52" />
      <L d="M0 820 C300 780 500 840 800 810 C1100 780 1300 840 1600 800" />
      <path className="fl" d="M560 830 Q600 770 680 790 Q730 800 750 830 Z M1000 805 Q1040 760 1100 775 Q1130 785 1140 805 Z" fill="#082c40" />
      {/* seaweed */}
      {[150, 200, 250, 1360, 1420, 1490, 1540].map((x, i) => (
        <g key={x}>
          <Loop cls="sway-slow" delay={-i * 0.7}>
            <L d={`M${x} 830 C${x + 20} 760 ${x - 20} 700 ${x} ${640 - (i % 3) * 40} C${x + 15} 590 ${x - 10} 560 ${x + 5} ${520 - (i % 3) * 50}`} c="kelp" w={4} />
          </Loop>
        </g>
      ))}
      {/* coral */}
      <L d="M340 820 V740 M340 780 L300 730 L296 690 M340 770 L380 720 L392 680 M300 730 L276 712 M380 720 L410 705" c="coral" w={5} />
      <L d="M1230 800 V730 M1230 760 L1200 715 M1230 750 L1262 702 L1270 670 M1200 715 L1188 690" c="coral" w={5} />
      {/* jellyfish */}
      <g transform="translate(1180 230)">
        <Loop cls="bob">
          <path className="fl" d="M-40 0 C-40 -50 40 -50 40 0 Z" fill="#f3b5ff" fillOpacity=".45" />
          <L d="M-40 0 C-40 -50 40 -50 40 0 Z M-28 0 q-6 30 0 60 M-10 0 q6 35 0 70 M10 0 q-6 35 0 70 M28 0 q6 30 0 60" />
        </Loop>
      </g>
      {/* fish */}
      <Fish x={0} y={300} color="#ffd35c" dur={16} delay={-3} />
      <Fish x={0} y={420} s={0.7} color="#ff9f59" dur={12} delay={-8} flip />
      <Fish x={0} y={560} s={0.9} color="#7fe0ff" dur={18} delay={-12} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Fish key={k} x={(k % 3) * 46} y={200 + k * 22} s={0.45} color="#ffe28a" dur={20} delay={-14 - k * 0.15} flip />
      ))}
      {/* scuba divers — glide across with scroll */}
      <g data-act="divers">
        <Diver x={360} y={340} s={1.15} suit="#12324a" tank="#ffd35c" torch />
        <Diver x={130} y={430} s={0.85} suit="#2b2357" tank="#ff9f59" delay={-1.2} />
      </g>
      {/* turtle — swims across with scroll */}
      <g data-act="turtle">
        <g transform="translate(0 500)">
          <Loop cls="bob">
            <path className="fl" d="M60 -12 L110 -55 L118 -40 Z M60 12 L110 50 L100 60 Z M-50 -20 L-80 -45 L-75 -25 Z M-50 20 L-80 42 L-70 48 Z" fill="#3f8a6c" />
            <ellipse className="fl" cx="0" cy="0" rx="70" ry="45" fill="#4f9a7c" />
            <ellipse className="ln" cx="0" cy="0" rx="70" ry="45" pathLength={1} />
            <L d="M-35 -30 L0 -12 L35 -30 M-35 30 L0 12 L35 30 M0 -12 V12 M-60 0 H-30 M30 0 H60" w={1.5} />
            <circle className="fl" cx="88" cy="-4" r="18" fill="#5aa886" />
            <circle className="fl" cx="96" cy="-8" r="3" fill="#04263f" />
          </Loop>
        </g>
      </g>
      {/* bubbles */}
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} className="fl bubble" cx={rnd(i, 11) * 1600} cy={880} r={3 + rnd(i, 12) * 7} fill="none" stroke="#d9f6ff" strokeOpacity=".7"
          style={{ animationDelay: `${-rnd(i, 13) * 8}s`, animationDuration: `${5 + rnd(i, 14) * 5}s` }} />
      ))}
    </g>
  );
}

/* ───────────── 4. BEACH WALK ───────────── */
function Walker({ x, dress = false }: { x: number; dress?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <circle className="ln" cx="0" cy="-140" r="14" pathLength={1} />
      <L d="M0 -126 V-62 M0 -110 L-14 -72" />
      {dress && <path className="fl" d="M0 -112 L-22 -56 H22 Z" fill="#ff7a59" />}
      <Loop cls="leg"><L d="M0 -62 L-4 0" /></Loop>
      <Loop cls="leg" delay={-0.45}><L d="M0 -62 L4 0" /></Loop>
    </g>
  );
}

export function BeachWalk() {
  const steps = Array.from({ length: 18 }, (_, i) => {
    const t = i / 17;
    const x = 140 + t * 820, y = 880 - t * 210, side = i % 2 ? 1 : -1;
    return { x: x + side * 8, y: y + side * 10, i };
  });
  return (
    <g className="scene sc-beach">
      <rect width="1600" height="900" fill="url(#gBeach)" />
      <g data-act="sun"><circle className="fl" cx="1180" cy="250" r="70" fill="#ffd27a" /><circle className="ln" cx="1180" cy="250" r="70" pathLength={1} /></g>
      <rect className="fl" x="0" y="470" width="1600" height="150" fill="#5fb0d0" />
      <L d="M0 470 H1600" />
      <Loop cls="drift" dur={40}>
        <L d="M480 470 L540 470 L530 482 L490 482 Z M510 470 V420 L540 462 Z" w={1.5} />
      </Loop>
      <path className="fl shimmer" d="M1120 500 H1240 M1140 520 H1220 M1160 540 H1200" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
      <rect className="fl" x="0" y="600" width="1600" height="300" fill="#f2dcae" />
      <Loop cls="wave-x" dur={7}>
        <path className="fl" d={`${waveD(604, 10)} V640 H-400 Z`} fill="#e8f6fb" />
      </Loop>
      <Loop cls="wave-x" dur={7}>
        <L d={waveD(604, 10)} />
      </Loop>
      {steps.map((s) => (
        <ellipse key={s.i} data-act="step" cx={s.x} cy={s.y} rx="7" ry="12" fill="#c9a874" transform={`rotate(-25 ${s.x} ${s.y})`} opacity="0" />
      ))}
      <Palm x={130} y={640} s={1.2} fill="#7a5233" />
      <Palm x={1480} y={630} s={0.9} flip fill="#7a5233" />
      {[[300, 180], [380, 210], [860, 150]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <Loop cls="gull" delay={-i * 0.4}><L d="M0 0 Q10 -10 20 0 Q30 -10 40 0" /></Loop>
        </g>
      ))}
      {/* couple walking — moves with scroll */}
      <g data-act="couple">
        <g transform="translate(260 760) scale(1.15)">
          <Walker x={0} />
          <Walker x={46} dress />
          <L d="M-14 -72 Q18 -60 32 -76" />
        </g>
      </g>
    </g>
  );
}

/* ───────────── 5. BEACH VIEW ACCOMMODATION + LIGHTHOUSE ───────────── */
function Cottage({ x }: { x: number }) {
  return (
    <g>
      <path className="fl" d={`M${x - 70} 660 V590 H${x + 70} V660 Z`} fill="#f6e3cf" />
      <path className="fl" d={`M${x - 90} 595 L${x} 530 L${x + 90} 595 Z`} fill="#5b3a4a" />
      <rect data-act="win" x={x - 52} y="604" width="28" height="24" fill="#ffc35c" opacity="0" />
      <rect data-act="win" x={x + 24} y="604" width="28" height="24" fill="#ffc35c" opacity="0" />
      <L d={`M${x - 70} 660 V590 H${x + 70} V660 M${x - 90} 595 L${x} 530 L${x + 90} 595 Z M${x - 12} 660 V620 H${x + 12} V660 M${x - 52} 604 h28 v24 h-28 Z M${x + 24} 604 h28 v24 h-28 Z M${x - 100} 662 H${x + 100}`} />
    </g>
  );
}

export function Stay() {
  return (
    <g className="scene sc-stay">
      <rect width="1600" height="900" fill="url(#gSunset)" />
      <g data-act="sunset"><circle className="fl" cx="1000" cy="520" r="90" fill="#ffd59a" /></g>
      <rect className="fl" x="0" y="520" width="1600" height="140" fill="#7a5f8e" />
      <L d="M0 520 H1600" />
      {[540, 560, 580, 600, 620].map((y, i) => (
        <path key={y} className="fl shimmer" d={`M${1000 - 70 + i * 10} ${y} H${1000 + 70 - i * 10}`} stroke="#ffd59a" strokeWidth="3" style={{ animationDelay: `${-i * 0.3}s` }} />
      ))}
      <Loop cls="wave-x" dur={8}><path className="fl" d={waveD(640, 6)} stroke="#ffe2c4" strokeOpacity=".6" fill="none" /></Loop>
      <path className="fl" d="M0 650 Q400 640 800 655 T1600 650 V900 H0 Z" fill="#e9b98a" />
      {/* lighthouse beams */}
      <polygon className="fl lh-beam" points="1335,286 1335,302 560,400 560,190" fill="url(#beamL)" style={{ transformOrigin: "1335px 294px" }} />
      <polygon className="fl lh-beam" points="1335,286 1335,302 2100,400 2100,190" fill="url(#beamR)" style={{ transformOrigin: "1335px 294px", animationDelay: "-3s" }} />
      {/* rocks + lighthouse */}
      <path className="fl" d="M1160 690 Q1200 610 1270 620 Q1330 590 1400 615 Q1470 600 1540 690 Z" fill="#3a2a3d" />
      <path className="fl" d="M1290 620 L1305 330 H1365 L1380 620 Z" fill="#fff4ec" />
      <path className="fl" d="M1291 590 H1379 L1377 560 H1293 Z M1297 490 H1373 L1372 460 H1298 Z M1302 400 H1368 L1367 370 H1303 Z" fill="#d6455a" />
      <circle className="fl glow" cx="1335" cy="294" r="60" fill="url(#gGlow)" />
      <rect className="fl" x="1312" y="272" width="46" height="44" fill="#ffd27a" />
      <L d="M1290 620 L1305 330 H1365 L1380 620 M1295 330 H1375 M1295 318 H1375 M1312 318 V272 H1358 V318 M1300 272 L1335 242 L1370 272 Z M1335 242 V228 M1320 620 V585 H1350 V620" />
      {[180, 390, 600, 810].map((x) => <Cottage key={x} x={x} />)}
      <Palm x={60} y={665} s={0.9} fill="#5b3a4a" />
      <Palm x={920} y={665} s={0.8} flip fill="#5b3a4a" />
      {[[1100, 200], [1160, 230], [700, 160]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><Loop cls="gull" delay={-i * 0.5}><L d="M0 0 Q10 -10 20 0 Q30 -10 40 0" /></Loop></g>
      ))}
    </g>
  );
}

/* ───────────── 6. HORSE RIDING ───────────── */
export function Horse() {
  const leg = (x: number, d: number) => (
    <g transform={`translate(${x} 18)`}>
      <Loop cls="gallop" delay={d}><path d="M0 0 L10 38 L3 76 L12 79" fill="none" stroke="#3a2418" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></Loop>
    </g>
  );
  return (
    <g className="scene sc-horse">
      <rect width="1600" height="900" fill="url(#gGold)" />
      <circle className="fl" cx="1150" cy="470" r="130" fill="#fff1c9" fillOpacity=".9" />
      <rect className="fl" x="0" y="520" width="1600" height="90" fill="#d98a64" />
      <L d="M0 520 H1600" />
      <rect className="fl" x="0" y="600" width="1600" height="110" fill="#e8a777" />
      <rect className="fl" x="0" y="706" width="1600" height="194" fill="#f0c28f" />
      <path className="fl shimmer" d="M1080 640 H1220 M1100 660 H1200 M1120 680 H1180" stroke="#fff1c9" strokeWidth="3" />
      <Loop cls="wave-x" dur={6}><path className="fl" d={waveD(602, 8)} stroke="#fff3df" strokeWidth="3" fill="none" /></Loop>
      <Loop cls="wave-x" dur={9}><L d={waveD(560, 5, 260)} /></Loop>
      {[[300, 200], [360, 230], [1400, 180]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><Loop cls="gull" delay={-i * 0.3}><L d="M0 0 Q10 -10 20 0 Q30 -10 40 0" /></Loop></g>
      ))}
      <defs>
        <g id="horseShape">
          <Loop cls="gallop-bob">
            <Loop cls="tail"><path d="M-86 -14 Q-140 -6 -138 50" fill="none" stroke="#3a2418" strokeWidth="12" strokeLinecap="round" /></Loop>
            {leg(-62, 0)}{leg(-44, -0.18)}{leg(52, -0.27)}{leg(70, -0.45)}
            <ellipse cx="0" cy="0" rx="92" ry="38" fill="#3a2418" />
            <path d="M58 -22 L104 -88 L132 -80 L98 -4 Z" fill="#3a2418" />
            <path d="M106 -92 Q126 -104 164 -68 L156 -56 Q132 -66 118 -64 Z M110 -92 L114 -108 L122 -94" fill="#3a2418" />
            <path d="M100 -88 Q84 -60 68 -28" fill="none" stroke="#3a2418" strokeWidth="10" strokeLinecap="round" />
            {/* rider */}
            <path d="M-6 -36 L14 -104 M14 -96 L58 -74 L118 -76 M-6 -36 L24 -6 L14 22" fill="none" stroke="#3a2418" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="-122" r="14" fill="#3a2418" />
            <path d="M4 -132 H36 L30 -142 H10 Z" fill="#3a2418" />
          </Loop>
        </g>
      </defs>
      <g data-act="horse">
        <g transform="translate(0 610) scale(1.3)">
          <use href="#horseShape" />
          <use href="#horseShape" transform="matrix(1 0 0 -1 0 190)" opacity=".18" />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} className="splash" cx={-90 - k * 14} cy={78} r={4 + k} fill="#fff3df" style={{ animationDelay: `${-k * 0.12}s` }} />
          ))}
        </g>
      </g>
    </g>
  );
}

/* ───────────── 7. SWIMMING POOL ───────────── */
export function Pool() {
  const pool = "M330 520 H1270 L1450 870 H150 Z";
  return (
    <g className="scene sc-pool">
      <rect width="1600" height="900" fill="url(#gPoolSky)" />
      <circle className="fl" cx="1380" cy="140" r="60" fill="#ffe08a" />
      {/* villa */}
      <path className="fl" d="M220 470 V330 H700 V470 Z M700 470 V270 H1100 V470 Z" fill="#ffffff" />
      <path className="fl" d="M260 360 H660 V440 H260 Z M740 300 H1060 V440 H740 Z" fill="#bfe3ee" />
      <L d="M220 470 V330 H700 V470 M700 470 V270 H1100 V470 M200 330 H720 M680 270 H1120 M260 360 H660 V440 H260 Z M740 300 H1060 V440 H740 Z M460 360 V440 M900 300 V440" />
      <Palm x={120} y={480} s={1.3} fill="#7a5233" />
      <Palm x={1240} y={480} s={1.1} flip fill="#7a5233" />
      <Palm x={1500} y={490} s={1.4} fill="#7a5233" />
      <rect className="fl" x="0" y="470" width="1600" height="430" fill="#f2e6d3" />
      <L d="M0 470 H1600" />
      {/* loungers + umbrellas */}
      {[380, 560, 940].map((x) => (
        <L key={x} d={`M${x} 506 H${x + 110} L${x + 140} 474 M${x + 10} 506 V516 M${x + 100} 506 V516`} w={3} />
      ))}
      {[[760, "#ff7a59"], [1130, "#ffd35c"]].map(([x, c]) => (
        <g key={x as number}>
          <path className="fl" d={`M${(x as number) - 80} 410 Q${x} 350 ${(x as number) + 80} 410 Z`} fill={c as string} />
          <L d={`M${(x as number) - 80} 410 Q${x} 350 ${(x as number) + 80} 410 Z M${x} 380 V508`} />
        </g>
      ))}
      {/* pool */}
      <clipPath id="poolClip"><path d={pool} /></clipPath>
      <path className="fl" d={pool} fill="url(#gPool)" />
      <g className="fl" clipPath="url(#poolClip)">
        {Array.from({ length: 9 }, (_, i) => (
          <Loop key={i} cls="wave-x" dur={5 + (i % 3)} delay={-i}>
            <path d={waveD(550 + i * 36, 6, 120)} stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" />
          </Loop>
        ))}
        {[[520, 640], [1000, 760], [800, 580]].map(([x, y], i) => (
          <ellipse key={i} className="ripple" cx={x} cy={y} rx="50" ry="12" fill="none" stroke="#fff" strokeWidth="2" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${-i * 0.9}s` }} />
        ))}
      </g>
      <L d={pool} w={4} />
      <L d="M352 536 H1250 L1418 854 H182 Z" w={1} />
      <L d="M1300 600 V530 Q1300 505 1320 508 M1340 600 V530 Q1340 505 1360 508 M1300 550 H1340 M1300 575 H1340" w={3} />
      {/* float ring */}
      <g transform="translate(560 760)"><Loop cls="bob"><circle className="fl" r="26" fill="none" stroke="#ff6fa8" strokeWidth="12" /></Loop></g>
      {/* swimmer — crosses with scroll */}
      <g data-act="swimmer">
        <g transform="translate(330 690)">
          <ellipse className="fl" cx="-40" cy="8" rx="60" ry="10" fill="#fff" fillOpacity=".35" />
          <circle className="fl" cx="0" cy="0" r="14" fill="#6b4630" />
          <Loop cls="stroke-arm"><path className="fl" d="M8 4 Q30 -26 52 2" fill="none" stroke="#6b4630" strokeWidth="7" strokeLinecap="round" /></Loop>
        </g>
      </g>
    </g>
  );
}

/** Shared gradients for all scenes. */
export function SceneDefs() {
  const lin = (id: string, stops: [number, string, number?][], x2 = 0, y2 = 1) => (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      {stops.map(([o, c, op], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />)}
    </linearGradient>
  );
  return (
    <defs>
      {lin("gParty", [[0, "#0d0722"], [0.6, "#2a1052"], [1, "#4a1a5e"]])}
      {lin("gWine", [[0, "#1e0f0c"], [0.7, "#4a2018"], [1, "#5e2c1e"]])}
      {lin("gSea", [[0, "#2ba6c8"], [0.45, "#0b5a80"], [1, "#03223a"]])}
      {lin("gTorch", [[0, "#fff6c8", 0.5], [1, "#fff6c8", 0]], 1, 0)}
      {lin("gBeach", [[0, "#9fd4ee"], [0.5, "#ffe6c4"], [1, "#ffe6c4"]])}
      {lin("gSunset", [[0, "#34336b"], [0.35, "#a8577a"], [0.58, "#ffb17e"], [1, "#ffc98b"]])}
      {lin("gGold", [[0, "#f59f5d"], [0.55, "#fdd9a0"], [1, "#fdd9a0"]])}
      {lin("gPoolSky", [[0, "#a9e0f2"], [0.5, "#effafd"]])}
      {lin("gPool", [[0, "#69dbe6"], [1, "#1597ba"]])}
      {lin("beamPink", [[0, "#ff4d9d", 0.7], [1, "#ff4d9d", 0]])}
      {lin("beamBlue", [[0, "#5ce1ff", 0.6], [1, "#5ce1ff", 0]])}
      {lin("beamGold", [[0, "#ffc44d", 0.5], [1, "#ffc44d", 0]])}
      {lin("beamL", [[0, "#fff3c4", 0], [1, "#fff3c4", 0.75]], 1, 0)}
      {lin("beamR", [[0, "#fff3c4", 0.75], [1, "#fff3c4", 0]], 1, 0)}
      <radialGradient id="gDisco"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#8d86b5" /></radialGradient>
      <radialGradient id="gGlow"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".55" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

export const SCENES = [Party, WineDine, Underwater, BeachWalk, Stay, Horse, Pool];
