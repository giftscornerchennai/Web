import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { getCanonicalSiteUrl } from "@/lib/seo/site-url";
import { seoConfig } from "@/lib/seo/config";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: seoConfig.themeColor,
};

export const metadata: Metadata = {
  metadataBase: new URL(getCanonicalSiteUrl()),
  title: {
    default: seoConfig.homeTitle,
    template: `%s | ${seoConfig.siteName}`,
  },
  description: seoConfig.defaultDescription,
  openGraph: {
    title: seoConfig.siteName,
    description: seoConfig.defaultDescription,
    locale: seoConfig.locale,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: seoConfig.siteName,
    description: seoConfig.defaultDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${openSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-brand-page text-brand-text">{children}</body>
    </html>
  );
}
