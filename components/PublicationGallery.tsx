"use client";

import { useRef, useState } from "react";
import s from "@/app/ipondy-maps/maps.module.css";

type Edition = {
  date: string;
  type: string;
  file: string;
  thumbnail?: string;
  pages?: string[];
};

export default function PublicationGallery({ editions, path, publication }: {
  editions: Edition[];
  path: string;
  publication: "Maps" | "Express";
}) {
  const isMap = publication === "Maps";
  const dialog = useRef<HTMLDialogElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const [edition, setEdition] = useState(editions[0]);
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState(false);

  function showPage(index: number) {
    setPage(index);
    setError(false);
    setZoom(1);
    viewer.current?.scrollTo(0,0);
  }

  function scale(next: number) {
    const box = viewer.current!;
    const ratio = next / zoom;
    const left = (box.scrollLeft + box.clientWidth / 2) * ratio - box.clientWidth / 2;
    const top = (box.scrollTop + box.clientHeight / 2) * ratio - box.clientHeight / 2;
    setZoom(next);
    requestAnimationFrame(() => box.scrollTo(left, top));
  }

  return <>
    <div className={s.grid}>
      {editions.map(item => (
        <article key={item.file}>
          <button className={s.card} onClick={()=>{
            setEdition(item);
            showPage(0);
            dialog.current?.showModal();
          }}>
            <span className={s.art}>
              <img loading="lazy" src={path+(item.thumbnail ?? item.file)} alt="" />
              <small>{item.type} · {item.pages ? item.pages.length + " pages" : "Cover"}</small>
            </span>
            <strong>{item.date}</strong>
            <span className={s.preview}>Preview {item.pages?(isMap?"map":"issue"):"cover"} ↗</span>
          </button>
          <a href={path+item.file} download aria-label={"Download "+item.date+" "+item.type}>Download {item.type} ↓</a>
        </article>
      ))}
    </div>
    <dialog className={s.reader} ref={dialog} aria-labelledby="publication-title" onKeyDown={event=>{
      if (!edition.pages || zoom!==1) return;
      if (event.key==="ArrowLeft" && page>0) showPage(page-1);
      if (event.key==="ArrowRight" && page<edition.pages.length-1) showPage(page+1);
    }}>
      <div className={s.toolbar}>
        <strong id="publication-title">{edition.date} · {edition.type}</strong>
        <button aria-label="Close preview" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      <div className={s.viewer} ref={viewer} tabIndex={0} aria-label="Scrollable preview">
        {error ? <p>Preview unavailable. <a href={path+edition.file}>Open original</a></p> :
          <img key={edition.file+page} src={path+(edition.pages?.[page] || edition.file)}
            alt={edition.date+" iPondy "+(isMap ? (edition.pages ? (page===0?"city map":"visitor guide") : "cover") : "Express page "+(page+1))}
            style={{width:zoom*100+"%",height:zoom*100+"%"}} onError={()=>setError(true)} />}
      </div>
      <div className={s.toolbar}>
        {edition.pages && <div>
          <button aria-label="Previous page" disabled={!page} onClick={()=>showPage(page-1)}>←</button>
          <span aria-live="polite">{page+1} / {edition.pages.length}</span>
          <button aria-label="Next page" disabled={page===edition.pages.length-1} onClick={()=>showPage(page+1)}>→</button>
        </div>}
        <div>
          <button aria-label="Zoom out" disabled={zoom===1} onClick={()=>scale(zoom/2)}>−</button>
          <button aria-label="Reset zoom" onClick={()=>scale(1)}>{zoom*100}%</button>
          <button aria-label="Zoom in" disabled={zoom===(edition.pages?16:2)} onClick={()=>scale(zoom*2)}>+</button>
        </div>
        <a href={path+edition.file} target="_blank" rel="noopener">Open {edition.type} ↗</a>
      </div>
    </dialog>
  </>;
}
