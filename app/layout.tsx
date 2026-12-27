import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "@/src/components/common/LayoutWrapper";
import ReduxProvider from "@/src/Provider/ReduxProvider";
import { LenisProvider } from "@/src/components/providers/LenisProvider";
import { Toaster } from "sonner";
import { sharedMetadata } from "@/src/lib/metadata";
import { getDentalClinicJsonLd, toJsonLd } from "@/src/lib/jsonLd";
import { getClinic } from "@/src/lib/publicData";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = sharedMetadata;
export const viewport: Viewport = { themeColor: "#0A363B" };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clinic = await getClinic();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <head>
        {/* Google Search Console Verification */}
        <meta name="google-site-verification" content="rkn7-k2s9KIvOPjeV3_pv_kTUMsCX9TXKDEbzC323mM" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLd(getDentalClinicJsonLd(clinic)),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ReduxProvider>
          <LenisProvider>
            <LayoutWrapper clinic={clinic}>{children}</LayoutWrapper>
          </LenisProvider>
          <Toaster position="top-center" richColors style={{ fontFamily: "inherit" }} />
        </ReduxProvider>
      </body>
    </html>
  );
}
