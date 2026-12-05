import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cormorant = localFont({
  variable: "--font-display",
  src: [
    { path: "./fonts/cormorant-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cormorant-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/cormorant-400-italic.woff2", weight: "400", style: "italic" },
  ],
  display: "swap",
});

const plusJakarta = localFont({
  variable: "--font-sans",
  src: "./fonts/jakarta-var.woff2",
  weight: "400 700",
  display: "swap",
});

const amiri = localFont({
  variable: "--font-arabic-display",
  src: [
    { path: "./fonts/amiri-400-ar.woff2", weight: "400", style: "normal" },
    { path: "./fonts/amiri-700-ar.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
});

const cairo = localFont({
  variable: "--font-arabic-sans",
  src: [
    { path: "./fonts/cairo-var-ar.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/cairo-var-lat.woff2", weight: "400 700", style: "normal" },
  ],
  display: "swap",
});

const SITE_ORIGIN =
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "عيد ميلاد مكتوب بين النجوم — أربع فصول، وذكريات صغيرة ما تتنساش.",
  description:
    "تجربة ذكريات تفاعلية ثلاثية الأبعاد بالعربي التونسي والإنجليزية لأربع فصول حقيقية بين تونس وصفاقس.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  openGraph: {
    title: "عيد ميلاد مكتوب بين النجوم",
    description:
      "تجربة ذكريات تفاعلية ثلاثية الأبعاد بالعربي التونسي والإنجليزية لأربع فصول حقيقية بين تونس وصفاقس.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "عيد ميلاد مكتوب بين النجوم",
    description:
      "تجربة ذكريات تفاعلية ثلاثية الأبعاد بالعربي التونسي والإنجليزية لأربع فصول حقيقية بين تونس وصفاقس.",
  },
  other: {
    google: "notranslate",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#081020",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar-TN"
      dir="rtl"
      translate="no"
      className={`notranslate ${cormorant.variable} ${plusJakarta.variable} ${amiri.variable} ${cairo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden bg-[var(--cream)] text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
