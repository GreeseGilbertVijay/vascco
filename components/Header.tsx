"use client";

import { directorySections, sectionPath } from "@/lib/categories";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import styles from "./Header.module.css";

const picks = [
  ["Wine & Dine", "wine-and-dine", "dining-1.webp"],
  ["Activities", "activities", "activity-1.webp"],
];
const publications = site.nav.filter(item => item.publication);
const pages = site.nav.filter(item => !item.publication && !item.href.startsWith("#"));
const mediaLabel = "Publications & Media";
const sections = site.nav.filter(item => item.href.startsWith("#"));

export default function Header({ home = true, sample = false }: { home?: boolean; sample?: boolean }) {
  const path = usePathname();
  const panel = useRef<HTMLDialogElement>(null);
  const desktopNav = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [account, setAccount] = useState({href:"/account",label:"Sign in / Sign up"});

  useEffect(() => {
    fetch("/api/portal").then(res => res.json()).then(({role}) => {
      if (role === "customer" || role === "user") setAccount({href:"/account",label:"My account"});
      if (role === "admin" || role === "superadmin") setAccount({href:"/dashboard",label:"Dashboard"});
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 300);
      last = y;
    };
    const outside = (event: PointerEvent) => {
      if (!desktopNav.current?.contains(event.target as Node)) setExpanded(null);
    };
    const desktop = matchMedia("(min-width: 1024px)");
    const resize = () => {
      panel.current?.close();
      setExpanded(null);
    };
    desktop.addEventListener("change", resize);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      desktop.removeEventListener("change", resize);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function close() {
    panel.current?.close();
    setExpanded(null);
    setHidden(false);
  }

  const logo = (
    <Link href={home ? "#top" : "/"} onClick={close} className={styles.brand} aria-label="Vascco home">
      <img src="/vascco%20logo.png" alt="" width={1000} height={314} />
    </Link>
  );
  const profile = (
    <Link href={account.href} className={styles.profile} aria-label={account.label}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 5 0 0 1 16 0v2" />
      </svg>
      <span>{account.label}</span>
    </Link>
  );
  const links = [{label:"Home",href:home?"#top":"/"}, ...pages].map(({href,label}) => (
    <Link key={href} href={href} onClick={close} aria-current={path === (href==="#top"?"/":href.replace(/\/$/,"") || "/") ? "page" : undefined}>
      {label}
    </Link>
  ));
  const mediaLinks = publications.map(({href,label}) => (
    <Link key={href} href={href} onClick={close}
      aria-current={path.replace(/\/$/, "") === href.replace(/\/$/, "") ? "page" : undefined}>
      {label === "Vascco Magazines" ? "Magazines" : label}
    </Link>
  ));

  function dropdown(id: string, label: string, children: React.ReactNode) {
    const open = expanded === id;
    return (
      <div className={styles.group}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(null); }}
        onKeyDown={e => {
          if (e.key === "Escape" && open) {
            setExpanded(null);
            e.currentTarget.querySelector("button")?.focus();
          }
        }}>
        <button aria-expanded={open} aria-controls={id} onClick={() => setExpanded(open ? null : id)}>
          {label} <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
        </button>
        <div id={id} hidden={!open}>{children}</div>
      </div>
    );
  }

  const directoryLinks=directorySections.map(section=>(
    <Link key={section.slug} href={sectionPath(section)} onClick={close}
      aria-current={path===sectionPath(section)?"page":undefined}>{section.title}</Link>
  ));

  const explore = (
    <div className={styles.explore} onClick={close}>
      <div className={styles.photos}>
        {picks.map(([title,id,file]) => (
          <Link key={id} href={id==="activities"?"/activities-pondicherry":(home?"":"/")+"#"+id}>
            <img src={"/"+file} loading="lazy" alt="" />
            <span>{title}</span>
          </Link>
        ))}
      </div>
      <div className={styles.sections}>
        {sections.map(({label,href}) => <Link key={href} href={(sample?"":"/sample")+href}>{label}</Link>)}
      </div>
    </div>
  );

  return (
    <>
      <header className={styles.bar} data-hidden={hidden && !expanded}>
        {logo}
        <nav ref={desktopNav} className={styles.desktop} aria-label="Main">
          {links.slice(0,2)}
          {dropdown("explore-links", "Explore", explore)}
          {dropdown("directory-links", "Accommodation", <div className={styles.media}>{directoryLinks}</div>)}
          {links.slice(2, 3)}
          {dropdown("publication-links", mediaLabel, <div className={styles.media}>{mediaLinks}</div>)}
          {links.slice(3)}
        </nav>
        <div className={styles.tools}>
          {profile}
          <button className={styles.toggle} aria-haspopup="dialog" aria-label="Open menu" onClick={() => panel.current?.showModal()}>
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h20M2 12h20M9 18h13" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>
      </header>
      <dialog ref={panel} className={styles.drawer} aria-label="Site menu" data-lenis-prevent
        onClick={e => { if (e.target === e.currentTarget) close(); }}>
        <div>
          <div className={styles.top}>{logo}<button className={styles.toggle} onClick={close} aria-label="Close menu">&times;</button></div>
          <nav aria-label="Main">
            {links.slice(0, 2)}
            <details><summary>Directory</summary>{directoryLinks}</details>
            {links.slice(2, 3)}
            <details>
              <summary>{mediaLabel}</summary>
              {mediaLinks}
            </details>
            {links.slice(3)}
          </nav>
          <h2>Explore Pondy</h2>
          {explore}
          {profile}
        </div>
      </dialog>
    </>
  );
}
