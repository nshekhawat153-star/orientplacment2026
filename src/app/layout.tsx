import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, DM_Mono, Inter } from "next/font/google";
import "./globals.css";
import { SiteProvider } from "@/context/SiteContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { UtmCapture } from "@/components/UtmCapture";
import { GlobalStickyCta } from "@/components/GlobalStickyCta";

const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const dmMono = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-dm-mono",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Legal Recruiters for Law Firms | Orion Placement",
  description:
    "Contingency legal recruiters for law firms hiring attorneys and paralegals. No upfront fees, you only pay if you hire, 90-day replacement guarantee.",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#08142A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSerifDisplay.variable} ${dmMono.variable} ${inter.variable}`}
    >
      <body className="clean" suppressHydrationWarning>
        <UtmCapture />
        <SiteProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <GlobalStickyCta />
        </SiteProvider>
      </body>
    </html>
  );
}
