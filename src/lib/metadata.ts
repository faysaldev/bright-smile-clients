import type { Metadata } from "next";

const SITE_URL = "https://bright-smile-fm.vercel.app";
const SITE_NAME = "Smile Cue";
const DEFAULT_DESCRIPTION =
  "Book a dentist online, get your serial number and follow the queue from your phone. Whitening, aligners, implants and root canal treatment.";

export const siteConfig = {
  url: SITE_URL,
  name: SITE_NAME,
  description: DEFAULT_DESCRIPTION,
  logo: `${SITE_URL}/logo-mark.png`,
  ogImage: `${SITE_URL}/opengraph-image.png`,
  twitterImage: `${SITE_URL}/twitter-image.png`,
  imageAlt: "Smile Cue — Your smile, your turn.",
} as const;

/**
 * Shared metadata defaults inherited by all pages.
 * Each page can override title / description via its own `metadata` export.
 */
export const sharedMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    other: { rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#008B83" },
  },
  title: {
    default: `${SITE_NAME}: Book a dentist online`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    // Brand
    SITE_NAME,
    "dental by faysal",
    "Smile Cue dentist",
    // Core services
    "dental clinic",
    "dentist",
    "dental care",
    "oral health",
    "dental treatment",
    "dental checkup",
    "dental cleaning",
    // Cosmetic
    "teeth whitening",
    "cosmetic dentistry",
    "dental veneers",
    "smile makeover",
    "teeth bleaching",
    "porcelain veneers",
    "smile design",
    // Restorative
    "dental implants",
    "dental crowns",
    "dental bridges",
    "tooth extraction",
    "root canal treatment",
    "dental fillings",
    "composite bonding",
    // Orthodontics
    "orthodontics",
    "braces",
    "clear aligners",
    "Invisalign",
    "teeth straightening",
    // Specialist types
    "family dentist",
    "emergency dentist",
    "pediatric dentist",
    "cosmetic dentist",
    "general dentist",
    "oral surgeon",
    // Patient intent
    "book dentist appointment",
    "dental appointment online",
    "affordable dentist",
    "best dentist near me",
    "dentist near me",
    "local dentist",
    "dental consultation",
    // Additional
    "gum disease treatment",
    "teeth sensitivity",
    "dentures",
    "dental x-ray",
    "preventive dentistry",
    "same day dental appointment",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  ...socialMetadata(`${SITE_NAME}: Book a dentist online`, DEFAULT_DESCRIPTION, SITE_URL),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
};

function socialMetadata(title: string, description: string, url: string): Metadata {
  return {
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [{
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.imageAlt,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: siteConfig.twitterImage, alt: siteConfig.imageAlt }],
    },
  };
}

/** Helper to build page-level metadata with OG overrides. */
export function buildPageMetadata({
  title,
  description,
  path = "",
}: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialMetadata(title, description, url),
  };
}
