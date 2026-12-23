import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { absoluteUrl, getCanonicalSiteUrl } from "@/lib/seo/site-url";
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
  manifest: absoluteUrl("/site.webmanifest"),
  icons: {
    icon: [
      { url: absoluteUrl("/favicon-48.png"), sizes: "48x48", type: "image/png" },
      { url: absoluteUrl("/favicon.ico"), sizes: "48x48", type: "image/x-icon" },
    ],
    apple: [
      {
        url: absoluteUrl("/apple-touch-icon.png"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: absoluteUrl("/favicon-48.png"),
  },
  openGraph: {
    title: seoConfig.siteName,
    description: seoConfig.defaultDescription,
    locale: seoConfig.locale,
    type: "website",
    images: [
      {
        url: absoluteUrl(siteConfig.faviconIconSrc),
        width: 512,
        height: 512,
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
  const favicon48 = absoluteUrl("/favicon-48.png");

  return (
    <html lang="en" className={`${openSans.variable} h-full antialiased`}>
      <head>
        {/* Google SERP favicon: stable absolute URL + gift-box PNG (see site-icon.png). */}
        <link rel="icon" type="image/png" sizes="48x48" href={favicon48} />
      </head>
      <body className="min-h-full bg-brand-page text-brand-text">{children}</body>
    </html>
  );
}
