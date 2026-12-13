import type { Metadata } from "next";
import { Public_Sans, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const sans = Public_Sans({
  variable: "--font-public",
  subsets: ["latin"],
});

const mono = Spline_Sans_Mono({
  variable: "--font-spline",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WorkElate Chief AI — Renewal Decision Auditor",
  description:
    "Deterministic evidence trail, trap rejection, privacy guardrails & replay safety console",
};

// Runs before first paint so the saved theme never flashes.
const themeScript = `try{var t=localStorage.getItem("workelate-theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-paper text-ink">{children}</body>
    </html>
  );
}
