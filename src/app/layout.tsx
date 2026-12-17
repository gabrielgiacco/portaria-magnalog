import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, Barlow_Semi_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowSemi = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-semi" });
const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["600"], variable: "--font-barlow-cond" });

export const metadata: Metadata = {
  title: "Portaria Magnalog",
  description: "Entrada e saída de caminhões da Magnalog",
  // Icone "cancela e guarita" (public/icons). Fica fora do login no middleware.
  icons: {
    icon: [
      { url: "/icons/icone.svg", type: "image/svg+xml" },
      { url: "/icons/icone-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/icons/apple-180.png", sizes: "180x180" },
  },
  appleWebApp: { capable: true, title: "Portaria", statusBarStyle: "default" },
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
