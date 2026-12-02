import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Noto_Sans_Bengali,
  JetBrains_Mono,
} from "next/font/google";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bengali",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nexora AI — Official Claude Pro, Claude Max & Google Gemini 4 Subscriptions",
  description:
    "Unlock the Power of AI with Nexora AI. Verified subscriptions for Anthropic Claude (Pro & Max) and Google Gemini 4 (Carbon, Hydrogen, Neon, Argon).",
  icons: {
    icon: "/nexora-logo.jpg",
    apple: "/nexora-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${jakarta.variable} ${notoBengali.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-[#FCFDFF] text-slate-900 selection:bg-blue-600/15 selection:text-blue-900">
        <LanguageProvider>
          <CurrencyProvider>{children}</CurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
