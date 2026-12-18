"use client";

import { useEffect, useRef, useState } from "react";
import PortalForm from "@/components/PortalForm";
import type { Magazine as Issue } from "@/lib/publications";
import styles from "./library.module.css";

const image = (issue: Issue, page = 1) => page === 1 ? issue.cover : "/issues/" + issue.id + "-" + page + ".webp";

export default function Library({issues}: {issues: Issue[]}) {
  const [latest, ...archive] = issues;
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(latest);
  const previewPages = selected.pages ? 4 : 1;
  const gate = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState(false);
  function request(issue: Issue, open = false) {
    setSelected(issue);
    setView(open);
    gate.current?.showModal();
  }
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.documentElement.classList.remove("is-loading");
  }, []);

  function preview(issue: Issue) {
    setSelected(issue);
    setPage(1);
    dialog.current?.showModal();
  }

  return (
    <main className={styles.library}>
      <section className={styles.hero}>
        <div>
          <p className={styles.kicker}>Pondicherry &nbsp; / &nbsp; Travel &amp; Lifestyle</p>
          <h1 className="display">Vascco<br />Magazines<span>.</span></h1>
          <p className={styles.meta}>Latest issue &nbsp; &mdash; &nbsp; <strong>{latest.date}</strong></p>
          <div className={styles.actions}>
            <button className="btn" onClick={() => preview(latest)}>Preview issue &rarr;</button>
            <button className={styles.link} onClick={() => request(latest)}>Download PDF &darr;</button>
          </div>
        </div>
        <button className={styles.stack} onClick={() => preview(latest)} aria-label={"Preview " + latest.date}>
          {issues.slice(0, 3).reverse().map(issue => (
            <img key={issue.id} src={image(issue)} alt="" />
          ))}
        </button>
      </section>
      <section className={styles.archive}>
        <h2 className="display">Past issues <sup>({archive.length})</sup></h2>
        <div className={styles.grid}>
          {archive.map(issue => (
            <article key={issue.id}>
              <button onClick={() => preview(issue)} aria-label={"Preview " + issue.date}>
                <span><img loading="lazy" src={image(issue)} alt="" /></span>
                <strong>{issue.date} <small>Preview &nearr;</small></strong>
              </button>
              <button className={styles.link} onClick={() => request(issue)}>Download PDF &darr;</button>
            </article>
          ))}
        </div>
      </section>
      <dialog ref={dialog} className={styles.reader} aria-label={selected.date + " preview"}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") setPage(Math.max(1, page - 1));
          if (event.key === "ArrowRight") setPage(Math.min(previewPages, page + 1));
        }}>
        <div>
          <strong>{selected.date}</strong>
          <button aria-label="Close preview" onClick={() => dialog.current?.close()}>&times;</button>
        </div>
        <img key={image(selected, page)} src={image(selected, page)} alt={selected.date + " magazine page " + page} />
        <div>
          <button disabled={page === 1} aria-label="Previous page" onClick={() => setPage(page - 1)}>&larr;</button>
          <span aria-live="polite">Preview {page} / {previewPages}</span>
          <button disabled={page === previewPages} aria-label="Next page" onClick={() => setPage(page + 1)}>&rarr;</button>
        </div>
        <div>
          <button className={styles.link} onClick={() => request(selected,true)}>Full PDF {selected.pages && "(" + selected.pages + " pages)"} &nearr;</button>
          <button className={styles.link} onClick={() => request(selected)}>Download &darr;</button>
        </div>
      </dialog>
      <dialog className="download-gate" ref={gate} aria-labelledby="issue-title">
        <button aria-label="Close" onClick={() => gate.current?.close()}>&times;</button>
        <p className="eyebrow">Vascco Magazines</p>
        <h2 id="issue-title">{selected.date}</h2>
        <PortalForm key={selected.id + String(view)} mode="download" issue={selected.id} view={view} close={() => gate.current?.close()} />
      </dialog>
    </main>
  );
}
