import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { getSettings, siteUrl } from "@/lib/settings";
import ServiceWorkerRegister from "@/components/ui/ServiceWorkerRegister";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-nastaliq", display: "swap", preload: false });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${s.storeName} | Ladies & Gents Suits, Bedding and Razai Online in Pakistan`,
      template: `%s | ${s.storeName}`,
    },
    description:
      "Shop ladies suits, gents suits, bedsheets, razai, comforters and bed covers online in Pakistan. Elegance in every thread, with nationwide delivery and cash on delivery.",
    applicationName: s.storeName,
    appleWebApp: { capable: true, title: "Falaq", statusBarStyle: "default" },
    openGraph: { type: "website", siteName: s.storeName, locale: "en_PK", images: [{ url: "/brand/og-default.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
    verification: {
      ...(s.gscVerification ? { google: s.gscVerification } : {}),
      other: {
        ...(s.bingVerification ? { "msvalidate.01": s.bingVerification } : {}),
        ...(s.facebookDomainVerification ? { "facebook-domain-verification": s.facebookDomainVerification } : {}),
        ...(s.pinterestVerification ? { "p:domain_verify": s.pinterestVerification } : {}),
      },
    },
  };
}

export const viewport: Viewport = { themeColor: "#753E50", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" data-scroll-behavior="smooth" className={`${cormorant.variable} ${dmSans.variable} ${nastaliq.variable}`}>
      <body className="min-h-dvh">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
