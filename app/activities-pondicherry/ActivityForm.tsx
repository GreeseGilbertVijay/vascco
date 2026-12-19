"use client";
import { useEffect, useRef, useState } from "react";
import { Captcha, getCaptcha } from "@/components/Captcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";
import { directory, types, stayDirectory, type ActivityEdit } from "@/lib/activities";
import { categories } from "@/lib/categories";
import editor from "../events-pondicherry/events.module.css";
import s from "./style.module.css";

type Props = {stay?:boolean; initial?:ActivityEdit; id?:string; rating?:number; comment?:string};

export function PublishNotice({id,stay=false}:{id:string;stay?:boolean}) {
  const [show,setShow]=useState(false);
  useEffect(()=>{
    if (sessionStorage.getItem("createdActivity")===(stay?stayDirectory:directory)+"/"+id) {
      sessionStorage.removeItem("createdActivity");
      setShow(true);
    }
  },[id,stay]);
  return show?<div role="status" className={s.success}>{stay?"Accommodation":"Activity"} created successfully!</div>:null;
}

export default function ActivityForm({stay=false,initial,id,rating=0,comment}:Props) {
  const tab=stay?"accommodation":"activities";
  const noun=stay?"accommodation":"activity";
  const dialog=useRef<HTMLDialogElement>(null);

  const [stars,choose]=useState(rating);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const action=id?(rating?"Update review":"Write a review"):initial?"Save changes":"Publish "+noun;
  const form=<form className="portal-form" onSubmit={async e=>{
    e.preventDefault();
    if (busy) return;
    const data=new FormData(e.currentTarget);
    if (stay) data.set("kind","accommodation");
    if (!id) {
      if (initial) data.set("activityId",initial.activityId);
      for (const node of Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-field]"))) {
        const {field,label,limit}=node.dataset;
        const text=node.innerText.trim();
        if (!text || text.length>Number(limit)) {
          node.focus();
          return setMessage(label+" requires 1 to "+limit+" characters.");
        }
        data.set(field!,text);
        data.set(field+"Html",node.innerHTML);
      }
      const bytes=["image","banner"].reduce((n,key)=>n+(data.get(key) as File).size,0);
      if (bytes>4000000) return setMessage("Both images together must be 4 MB or smaller.");
    }
    setBusy(true);
    setMessage("");
    try {
      if (recaptchaEnabled) data.set("captcha",await getCaptcha(id?"review_activity":"publish_activity"));
      const res=await fetch("/api/activities"+(id?"?review="+id:""),{method:"POST",body:data});
      const result=await res.json();
      if (!res.ok) setMessage(result.message);
      else if (id) { window.location.hash="reviews"; window.location.reload(); }
      else if (initial) window.location.assign("/dashboard?tab="+tab+"&updated=1");
      else {
        try { sessionStorage.setItem("createdActivity",result.url); } catch {}
        window.location.assign(result.url);
      }
    } catch { setMessage("Could not save. Check your connection and retry."); }
    finally { setBusy(false); }
  }}>
    <Captcha />
    {id ? <>
      <fieldset><legend>Your rating</legend>
        {[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+" stars"} aria-pressed={stars===n}
          onClick={()=>choose(n)} style={{color:n<=stars?"#c65b00":"#aaa"}}>★</button>)}
        <input type="hidden" name="rating" value={stars}/>
      </fieldset>
      <label>Your review<textarea name="comment" defaultValue={comment} rows={5} maxLength={2000} required/></label>
    </> : <>
      <label>{stay?"Categories":"Activity type"}
        <select name="category" defaultValue={initial?.category??(stay?"":types[0])} required>
          {stay && <option value="">Select Category</option>}
          {stay ? categories.map(({value,label})=><option key={value} value={value}>{label}</option>)
            : types.map(t=><option key={t}>{t}</option>)}
        </select>
      </label>
      {!stay && <label>Title<input name="title" defaultValue={initial?.title} maxLength={140} required/></label>}
      <label>Company name<input name="companyName" defaultValue={initial?.companyName || (stay?initial?.title:"")} autoComplete="organization" maxLength={140} required/></label>
      {stay && <label>Email (optional)<input type="email" name="email" defaultValue={initial?.email} autoComplete="email" maxLength={254}/></label>}
      <label>Phone number<input type="tel" name="phone" defaultValue={initial?.phone} required maxLength={24}/></label>
      {stay && <>
        <label>Starting rate per night (INR, optional)<input name="nightlyRate" type="number" min={1} max={10000000} defaultValue={initial?.nightlyRate??""}/></label>
        <label>Amenities (comma separated)<input name="amenities" placeholder="Wi-Fi, pool, breakfast" maxLength={1000} defaultValue={initial?.amenities}/></label>
        <label className={editor.wide}><span><input type="checkbox" name="verified" defaultChecked={initial?.verified} style={{width:"auto"}}/> Vascco verified</span></label>
      </>}
      <div className={editor.wide}>JPG, PNG or WebP · 4 MB combined{initial && ". Leave files blank to keep current images."}</div>
      <label>Card image<input type="file" name="image" accept="image/jpeg,image/png,image/webp" required={!initial}/></label>
      <label>Banner image (optional)<input type="file" name="banner" accept="image/jpeg,image/png,image/webp"/></label>
      {initial?.hasBanner && <label className={editor.wide}><span><input style={{width:"auto"}} type="checkbox" name="removeBanner"/> Remove current banner</span></label>}
      <RichField name="address" label="Address" initial={initial} limit={500}/>
      <RichField name="hours" label={stay?"Check-in and check-out":"Opening hours"} initial={initial} limit={500}/>
      <label className={editor.wide}>Map location (optional)<input name="mapLocation" defaultValue={initial?.mapLocation} maxLength={500} placeholder="Place name, address or coordinates. Defaults to the address above."/></label>
      <label className={editor.wide}>Website links (one HTTPS URL per line)<textarea name="links" defaultValue={initial?.links.join("\n")} placeholder="https://"/></label>
      <RichField name="about" label="Detailed information" initial={initial} limit={6000}/>
    </>}
    {message && <p className={editor.wide} role="alert">{message}</p>}
    <button className="btn" disabled={busy||!!id&&!stars}>{busy?"Saving...":id?"Save review":action}</button>
  </form>;
  return id ? <>
    <button className="btn" onClick={()=>dialog.current?.showModal()}>{action}</button>
    <dialog ref={dialog} className={s.dialog} aria-label={action} data-lenis-prevent="">
      <button className={s.close} onClick={()=>dialog.current?.close()}>Close ×</button>
      <h2>{action}</h2>{form}
    </dialog>
  </> : <div className={editor.editor}>
    {initial?<a href={"?tab="+tab}>Cancel editing</a>:<a href={stay?stayDirectory:directory}>View {tab} ↗</a>}
    <h2>{initial?"Edit":"Create"} {noun}</h2>{form}
  </div>;
}

function RichField({name,label,initial,limit}:{
  name:"address"|"hours"|"about"; label:string; initial?:ActivityEdit; limit:number;
}) {
  const rich=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (!initial || !rich.current) return;
    const html=initial[`${name}Html` as const];
    if (html) rich.current.innerHTML=html;
    else rich.current.textContent=initial[name];
  },[initial,name]);
  return <div className={name==="about"?editor.wide:undefined}>
        <strong id={name+"-label"}>{label}</strong>
        <div className={s.toolbar}>
          {([["Bold","bold"],["Italic","italic"],["Underline","underline"],["Heading","formatBlock","h3"],["Paragraph","formatBlock","p"],["Bullets","insertUnorderedList"],["Numbering","insertOrderedList"],["Clear formatting","removeFormat"]] as const).map(([label,command,value])=>
            <button type="button" key={label} onMouseDown={e=>e.preventDefault()} onClick={()=>{
              rich.current?.focus();
              document.execCommand(command,false,value);
            }}>{label}</button>)}
        </div>
        <div ref={rich} className={s.rich+" "+s.input} contentEditable role="textbox" aria-multiline="true" aria-required="true" aria-labelledby={name+"-label"} data-field={name} data-label={label} data-limit={limit}
          onPaste={e=>{e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"));}}
          onDrop={e=>e.preventDefault()}/>
  </div>;
}

export function DeleteActivity({activityId,title,stay=false}:{stay?:boolean;activityId:string;title:string}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  return <div><button type="button" className={s.deleteButton} disabled={busy} onClick={async()=>{
    if (!window.confirm('Delete "'+title+'" and all its reviews permanently?')) return;
    setBusy(true);
    try {
      const data=new FormData();
      data.set("activityId",activityId);
      data.set("action","delete");
      if (stay) data.set("kind","accommodation");
      if (recaptchaEnabled) data.set("captcha",await getCaptcha("publish_activity"));
      const res=await fetch("/api/activities",{method:"POST",body:data});
      if (res.ok) window.location.assign("/dashboard?tab="+(stay?"accommodation":"activities")+"&deleted=1");
      else setError((await res.json()).message);
    } catch {setError("Could not delete. Check your connection and retry.");}
    finally {setBusy(false);}
  }}>{busy?"Deleting…":"Delete"}</button>{error && <p role="alert">{error}</p>}</div>;
}
