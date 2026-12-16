import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, Barlow_Semi_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowSemi = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-semi" });
const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["600"], variable: "--font-barlow-cond" });

export const metadata: Metadata = {
  title: "Portaria Magnalog",
  description: "Entrada e saída de caminhões da Magnalog",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1b3f94",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${barlow.variable} ${barlowSemi.variable} ${barlowCond.variable}`}>
      <body>{children}</body>
    </html>
  );
}
