"use client";

import { useState } from "react";
import Script from "next/script";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

declare global {
  interface Window {
    grecaptcha?: {
      ready(callback: () => void): void;
      execute(key: string, options: {action: string}): Promise<string>;
    };
  }
}

function getCaptcha(action: string) {
  const api = window.grecaptcha;
  if (!siteKey || !api) return Promise.resolve("");
  return new Promise<string>((resolve, reject) => {
    const timeout = setTimeout(() => resolve(""), 12000);
    api.ready(() => {
      Promise.resolve().then(() => api.execute(siteKey, {action}))
        .then(resolve, reject).finally(() => clearTimeout(timeout));
    });
  });
}

const labels = {
  signup:"Create account", signin:"Sign in", forgot:"Send reset code", reset:"Reset password",
  logout:"Sign out", contact:"Send enquiry", download:"Download PDF", role:"Change role"
};

export default function PortalForm({mode, issue, close, email, role, view=false}:{
  mode:keyof typeof labels; issue?:string; close?:()=>void; email?:string; role?:string; view?:boolean;
}) {
  const [busy,setBusy] = useState(false);
  const [visible,setVisible] = useState(false);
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
        const fields = Object.fromEntries(new FormData(form));
        const captcha = recaptchaEnabled ? await getCaptcha(mode).catch(() => "") : undefined;
        if (recaptchaEnabled && !captcha)
          return setNotice("Could not verify reCAPTCHA. Please reload the page and try again.");
        const response = await fetch("/api/portal",{
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({action:mode, issue, role, email, ...fields, captcha})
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
      {recaptchaEnabled && siteKey && <Script src={`https://www.google.com/recaptcha/api.js?render=${siteKey}`} />}
      {(lead || mode==="signup") && <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>}
      {lead && <label>Phone<input type="tel" name="phone" autoComplete="tel" maxLength={24} required /></label>}
      {!compact && <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
      {mode==="contact" && <label>Message<textarea name="message" rows={4} maxLength={3000} required /></label>}
      {mode==="reset" && <label>Reset code<input name="code" autoComplete="one-time-code" required /></label>}
      {["signin","signup","reset"].includes(mode) && <div className="password-field">
        <label>{mode==="reset"?"New password":"Password"}
          <input name="password" type={visible?"text":"password"} autoComplete={mode==="signin"?"current-password":"new-password"} minLength={8} maxLength={128} required />
        </label>
        <button type="button" aria-label={visible?"Hide password":"Show password"} onClick={()=>setVisible(!visible)}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>}
      {lead && <small>Vascco saves your details and shares them with support@vascco.in to handle this request.</small>}
      <button className="btn" disabled={busy}>{busy?"Please wait…":mode==="role"?(role==="admin"?"Make admin":"Remove admin"):view?"Open PDF":labels[mode]}</button>
      {notice && <p role="status">{notice}</p>}
    </form>
  );
}
