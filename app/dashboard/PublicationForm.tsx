"use client";

import { useState } from "react";
import { Captcha, getCaptcha } from "@/components/Captcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";
import s from "../events-pondicherry/events.module.css";

const publications = {
  magazines: {label:"Vascco Magazines", href:"/vascco-magazines/"},
  maps: {label:"iPondy Maps", href:"/ipondy-maps/"},
  express: {label:"iPondy Express", href:"/ipondy-express/"},
};

export default function PublicationForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [published, setPublished] = useState("");
  return <div className={s.editor}>
    <h2>Publish an edition</h2>
    <p>The cover and PDF keep their original filenames. The newest edition by month appears on the homepage.</p>
    <form className="portal-form" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      const form = event.currentTarget;
      const data = new FormData(form);
      setBusy(true);
      setMessage("");
      setPublished("");
      try {
        if (recaptchaEnabled) data.set("captcha", await getCaptcha("publish_publication"));
        const response = await fetch("/api/publications", {method:"POST", body:data});
        if (response.status === 413) return setMessage("The upload exceeds the server size limit.");
        const result = await response.json();
        setMessage(result.message);
        if (response.ok) {
          setPublished(publications[data.get("kind") as keyof typeof publications].href);
          form.reset();
        }
      } catch {
        setMessage("Could not publish the edition. Check your connection and try again.");
      } finally {
        setBusy(false);
      }
    }}>
      <Captcha />
      <label>Publication
        <select name="kind" required defaultValue="">
          <option value="" disabled>Choose a publication</option>
          {Object.entries(publications).map(([key, item]) =>
            <option key={key} value={key}>{item.label}</option>)}
        </select>
      </label>
      <label>Edition month<input type="month" name="month" placeholder="YYYY-MM" required /></label>
      <label>Cover image · JPG, PNG or WebP up to 10 MB
        <input type="file" name="cover" accept="image/jpeg,image/png,image/webp" required />
      </label>
      <label>PDF up to 100 MB
        <input type="file" name="pdf" accept="application/pdf" required />
      </label>
      {message && <p className={s.wide} role="status">{message} {published && <a href={published}>View publication ↗</a>}</p>}
      <button className="btn" disabled={busy}>{busy ? "Publishing…" : "Publish edition"}</button>
    </form>
  </div>;
}
