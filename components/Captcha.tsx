"use client";

import Script from "next/script";
import { recaptchaEnabled, siteKey } from "@/lib/recaptcha-config";

declare global {
  interface Window {
    grecaptcha?: {
      ready(callback: () => void): void;
      execute(key: string, options: {action: string}): Promise<string>;
    };
  }
}

let signalReady: () => void;
const loaded = new Promise<void>(resolve => { signalReady = resolve; });

export function getCaptcha(action: string) {
  return new Promise<string>((resolve) => {
    const timeout = setTimeout(() => resolve(""), 12000);
    loaded.then(async () => {
      try {
        resolve(await window.grecaptcha!.execute(siteKey, {action}));
      } catch {
        resolve("");
      } finally {
        clearTimeout(timeout);
      }
    });
  });
}

export function Captcha() {
  return recaptchaEnabled ? <Script
    src={`https://www.google.com/recaptcha/api.js?render=${siteKey}`}
    onReady={() => window.grecaptcha?.ready(signalReady)}
  /> : null;
}
