"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

export default function PageTransition() {
  const path=usePathname();
  const previous=useRef(path);
  const bar=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const indicator=bar.current!;
    let timeout:number;
    const reset=()=>{ indicator.hidden=true; window.clearTimeout(timeout); };
    function start(event:MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link=event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.hasAttribute("download") || link.origin!==location.origin ||
          link.pathname.replace(/\/$/,"")===location.pathname.replace(/\/$/,"")) return;
      reset();
      indicator.hidden=false;
      timeout=window.setTimeout(reset,8000);
    }
    document.addEventListener("click",start,true);
    window.addEventListener("pageshow",reset);
    return ()=>{
      reset();
      document.removeEventListener("click",start,true);
      window.removeEventListener("pageshow",reset);
    };
  },[path]);

  useLayoutEffect(()=>{
    if (previous.current===path) return;
    previous.current=path;
    if (bar.current) bar.current.hidden=true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main=document.querySelector("main");
    const animation=main?.animate(
      [{opacity:.65,translate:"0 5px"},{opacity:1,translate:"0 0"}],
      {duration:160,easing:"cubic-bezier(.22,1,.36,1)"}
    );
    return ()=>animation?.cancel();
  },[path]);

  return <div className="route-progress" aria-hidden="true" hidden ref={bar}/>;
}
