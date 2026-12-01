import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CtrlPAdminShortcut } from "@/components/CtrlPAdminShortcut";
import { getSiteSettings } from "@/lib/public-data";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "PekanCommunity — Satu Komunitas. Banyak Cerita.",
  description:
    "Pusat jaringan komunitas, DarkLights — The Yakuzami Organizations, dan aliansi Brother Till Death di Pekanbaru, Indonesia.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="id" className="dark">
      <body
        className={`${jakartaSans.variable} ${jetbrainsMono.variable} min-h-screen bg-[#060608] text-[#F5F5F7] antialiased selection:bg-red-600/40 selection:text-white`}
      >
        {children}
        <CtrlPAdminShortcut enabled={settings.ctrlPEnabled} />
      </body>
    </html>
  );
}
