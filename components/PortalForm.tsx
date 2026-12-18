"use client";

import { useState } from "react";

const labels = {
  signup:"Create account", signin:"Sign in", forgot:"Send reset code", reset:"Reset password",
  logout:"Sign out", contact:"Send enquiry", download:"Download PDF", role:"Change role"
};

export default function PortalForm({mode, issue, close, email, role, view=false}:{
  mode:keyof typeof labels; issue?:string; close?:()=>void; email?:string; role?:string; view?:boolean;
}) {
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const lead = mode==="download" || mode==="contact";
  const compact = mode==="role" || mode==="logout";
  return (
    <form className="portal-form" onSubmit={async event=>{
      event.preventDefault();
      const form = event.currentTarget;
      setBusy(true);
      setNotice("");
      try {
        const response = await fetch("/api/portal",{
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({action:mode, issue, role, email, ...Object.fromEntries(new FormData(form))})
        });
        const result = await response.json();
        if (!response.ok) return setNotice(result.message);
        if (mode==="download") {
          const link = document.createElement("a");
          link.href = result.url;
          if (!view) link.download = "";
          document.body.append(link);
          link.click();
          link.remove();
          close?.();
        } else if (result.url) window.location.assign(result.url);
        else { form.reset(); setNotice(result.message); }
      } catch { setNotice("Could not connect. Please try again."); }
      finally { setBusy(false); }
    }}>
      {(lead || mode==="signup") && <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>}
      {lead && <label>Phone<input type="tel" name="phone" autoComplete="tel" maxLength={24} required /></label>}
      {!compact && <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
      {mode==="contact" && <label>Message<textarea name="message" rows={4} maxLength={3000} required /></label>}
      {mode==="reset" && <label>Reset code<input name="code" autoComplete="one-time-code" required /></label>}
      {["signin","signup","reset"].includes(mode) && <label>{mode==="reset"?"New password":"Password"}
        <input name="password" type="password" autoComplete={mode==="signin"?"current-password":"new-password"} minLength={8} maxLength={128} required />
      </label>}
      {lead && <small>Vascco saves your details and shares them with support@vascco.in to handle this request.</small>}
      <button className="btn" disabled={busy}>{busy?"Please wait…":mode==="role"?(role==="admin"?"Make admin":"Remove admin"):view?"Open PDF":labels[mode]}</button>
      {notice && <p role="status">{notice}</p>}
    </form>
  );
}
