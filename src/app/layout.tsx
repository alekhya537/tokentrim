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
  title: "TokenTrim by Meterline — find the LLM spend you can cut",
  description:
    "Free LLM cost optimizer: describe your workload and see which cheaper model, prompt cache, or batch discount you are missing. Every price traced to the provider's official pricing page.",
  openGraph: {
    title: "TokenTrim by Meterline — find the LLM spend you can cut",
    description:
      "Describe your LLM workload and see which cheaper model, prompt cache, or batch discount you are missing. No login needed.",
    type: "website",
    siteName: "TokenTrim by Meterline",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim by Meterline — find the LLM spend you can cut",
    description:
      "Describe your LLM workload and see which cheaper model, prompt cache, or batch discount you are missing. No login needed.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
