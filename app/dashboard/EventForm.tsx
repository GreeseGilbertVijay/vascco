"use client";

import { useState } from "react";
import { Captcha, getCaptcha } from "@/components/Captcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";
import { categories, eventsPath } from "@/lib/events";
import s from "../events-pondicherry/events.module.css";

export default function EventForm() {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  return <div className={s.editor}>
    <a href={eventsPath}>View events ↗</a>
    <h2>Create event</h2>
    <form className="portal-form" onSubmit={async e=>{
      e.preventDefault();
      if (busy) return;
      setMessage("");
      const form=new FormData(e.currentTarget);
      setBusy(true);
      try {
        if (recaptchaEnabled) form.set("captcha",await getCaptcha("publish_event"));
        const res=await fetch("/api/events",{method:"POST",body:form});
        const result=await res.json();
        if (res.ok) window.location.assign(result.url);
        else setMessage(result.message);
      } catch { setMessage("Could not publish. Check your connection and try again."); }
      finally {setBusy(false);}
    }}>
      <Captcha />
      <label>Title<input name="title" maxLength={140} required /></label>
      <label>Category<select name="category" defaultValue="" required>
        <option value="" disabled>Choose a category</option>
        {categories.map(item=><option key={item}>{item}</option>)}
      </select></label>
      <label>Date<input type="date" name="date" required /></label>
      <label>Time (IST)<input type="time" name="time" required /></label>
      <label>Location<input name="location" placeholder="Area or venue" required maxLength={100}/></label>
      <label>Full address<input name="address" required maxLength={500}/></label>
      <label className={s.wide}>About the event<textarea name="about" rows={5} required maxLength={6000}/></label>
      <label className={s.wide}>Event images
        <input type="file" name="images" accept="image/png,image/webp,image/jpeg" multiple required/>
        <small>1–5 JPG, PNG or WebP files, 25 MB combined. The first image is the cover.</small>
      </label>
      <label>Contact number<input type="tel" name="phone" required maxLength={24}/></label>
      <label>Tickets available on<input name="platforms" placeholder="Platforms, box office or free entry" maxLength={250}/></label>
      <label>BookMyShow link<input name="bookmyshow" type="url" placeholder="https://" /></label>
      <label>Insider link<input name="insider" type="url" placeholder="https://" /></label>
      {message && <p role="alert" className={s.wide}>{message}</p>}
      <button className="btn" disabled={busy}>{busy?"Publishing…":"Publish event"}</button>
    </form>
  </div>;
}
