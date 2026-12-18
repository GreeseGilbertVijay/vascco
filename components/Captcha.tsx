"use client";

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

export function getCaptcha(action: string) {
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

export function Captcha() {
  return recaptchaEnabled && siteKey ? <Script src={`https://www.google.com/recaptcha/api.js?render=${siteKey}`} /> : null;
}
