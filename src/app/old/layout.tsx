import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WorkElate Chief AI — Renewal Decision Auditor",
  description:
    "Deterministic evidence trail, trap rejection, privacy guardrails & replay safety console",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="ambient-canvas min-h-full flex flex-col selection:bg-indigo-500/20 selection:text-indigo-950 dark:selection:text-indigo-100">
        {children}
      </body>
    </html>
  );
}
