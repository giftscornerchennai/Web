import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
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
  icons: {
    icon: [
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: siteConfig.faviconIconSrc, sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon-48.png",
  },
  openGraph: {
    title: seoConfig.siteName,
    description: seoConfig.defaultDescription,
    locale: seoConfig.locale,
    type: "website",
    images: [
      {
        url: siteConfig.faviconIconSrc,
        width: 1024,
        height: 1024,
        alt: siteConfig.logoAlt,
      },
    ],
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
