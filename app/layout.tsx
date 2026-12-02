import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "ClearLane Auto: a clearer road to your next policy", template: "%s | ClearLane Auto" },
  description: "ClearLane Auto helps drivers compare auto insurance options in plain language. A comparison and referral service, not an insurer.",
};

export const viewport: Viewport = { themeColor: "#FBF8F3", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={figtree.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
