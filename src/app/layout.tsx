import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "BDEducationManager — স্মার্ট স্কুল ম্যানেজমেন্ট সিস্টেম",
  description:
    "শিক্ষার্থী, কর্মী, ফি, পরীক্ষা, উপস্থিতি, SMS — সম্পূর্ণ স্কুল ব্যবস্থাপনা",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body className="min-h-screen bg-gray-100 text-gray-900 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
