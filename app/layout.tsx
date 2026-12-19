import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/PageTransition";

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
        <script async src="/page-reveal.js" />
      </head>
      <body><PageTransition/>{children}</body>
    </html>
  );
}
