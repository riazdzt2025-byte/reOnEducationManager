import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { ensureDatabaseReady } from "@/lib/store";

export const metadata: Metadata = {
  title: "reOnEduMan — স্মার্ট স্কুল ম্যানেজমেন্ট সিস্টেম",
  description:
    "reOnEduMan: শিক্ষার্থী, কর্মী, ফি, পরীক্ষা ও উপস্থিতি ব্যবস্থাপনা। Software Developed & Maintained by Habibur Rahman Riaz.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await ensureDatabaseReady();
  return (
    <html lang="bn">
      <body className="min-h-screen bg-gray-100 text-gray-900 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
