import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { directory, stayDirectory } from "@/lib/activities";
import s from "./not-found.module.css";

export const metadata = { title: "404 · Page not found | Vascco" };

export default function NotFound() {
  return <>
    <Header home={false} />
    <main id="top" className={s.page}>
      <div className={s.art} aria-hidden="true">
        4
        <svg viewBox="0 0 200 210" fill="none">
          <circle cx="100" cy="108" r="88" fill="#ffca56"/>
          <path d="M12 108a88 88 0 0 0 176 0" fill="#ffb54a"/>
          <path d="M8 60q12-5 20 6 5-12 18-11m103-25q9-3 15 5 5-10 15-9" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
          <path d="M100 25V8M77 62h46" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
          <path d="M85 61h30l13 111H72z" fill="#fffdf6"/>
          <path d="M82 84h36l3 24H79zm-6 48h48l3 24H73z" fill="#ed5936"/>
          <path d="M79 35h42v24H79z" fill="currentColor"/>
          <path d="M86 41h28v13H86z" fill="#fff5c9"/>
          <path d="M72 35l28-19 28 19zM54 174l15-13h62l15 13z" fill="currentColor"/>
          <path d="M4 177q16-10 32 0t32 0 32 0 32 0 32 0 32 0M36 193q16-10 32 0t32 0 32 0 32 0" stroke="#14708a" strokeWidth="6" strokeLinecap="round"/>
        </svg>
        4
      </div>
      <h1 className="display"><span className={s.hidden}>404 — </span>Page not found</h1>
      <p>This page may have moved, or the link may be incorrect.</p>
      <Link className={s.home} href="/">Back to home <span aria-hidden="true">→</span></Link>
      <nav aria-label="Explore Pondicherry">
        <Link href={stayDirectory}>Stay</Link>
        <Link href={directory}>Activities</Link>
        <Link href="/events-pondicherry">Events</Link>
      </nav>
    </main>
    <Footer />
  </>;
}
