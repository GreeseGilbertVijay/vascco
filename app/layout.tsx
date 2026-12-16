import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" });
const body = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "VASCCO — Design, Build & Deliver",
  description: "Vascco brings planning, engineering and execution under one roof.",
  icons: {
    icon: { url: "/vascco%20favicon.jpg", type: "image/jpeg", sizes: "32x32" },
    apple: "/vascco%20favicon.jpg",
  },
};

export const viewport: Viewport = { themeColor: "#1A1A1A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} is-loading`}>
      <body>{children}</body>
    </html>
  );
}
