import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" });
const body = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Vascco: Explore Pondicherry with Your guide to stays, dining, events, and shopping",
  description: "Discover places to stay, dine and shop in Pondicherry, explore local events and plan your visit with Vascco magazines and iPondy maps.",
  icons: {
    icon: { url: "/vascco%20favicon.jpg", type: "image/jpeg", sizes: "32x32" },
    apple: "/vascco%20favicon.jpg",
  },
};

export const viewport: Viewport = { themeColor: "#1A1A1A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} is-loading`}>
      <head>
        <style>{'@view-transition { navigation: auto; }'}</style>
        <script dangerouslySetInnerHTML={{ __html: `
          (() => {
            if (!document.referrer.startsWith(location.origin + "/")) return;
            const reveal = event => {
              if (event.viewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
              const main = document.querySelector("main");
              const target = main || document.body;
              if (!target?.animate) return;
              const start = main ? { opacity: 0, transform: "translateY(16px)" } : { opacity: 0 };
              target.animate([start, { opacity: 1 }], {
                duration: 340, easing: "cubic-bezier(.22, 1, .36, 1)", id: "page-reveal"
              });
            };
            addEventListener("onpagereveal" in window ? "pagereveal" : "DOMContentLoaded", reveal, { once: true });
          })();
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
