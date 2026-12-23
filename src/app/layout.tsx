import type { Metadata, Viewport } from "next";
import { Amiri, Aref_Ruqaa, Cinzel, Jost, Tajawal } from "next/font/google";
import localFont from "next/font/local";
import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/format";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "500", "600"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], weight: ["300", "400", "500"] });
const amiri = Amiri({ variable: "--font-amiri", subsets: ["arabic"], weight: ["400", "700"] });
/** King Fahd Complex Uthmanic Hafs: the typeface of the Madinah Mushaf, used for the Quran text. */
const hafs = localFont({ src: "../assets/fonts/UthmanicHafs.woff2", variable: "--font-hafs", weight: "400", display: "swap" });
const ruqaa = Aref_Ruqaa({ variable: "--font-ruqaa", subsets: ["arabic"], weight: ["400", "700"] });
const tajawal = Tajawal({ variable: "--font-tajawal", subsets: ["arabic"], weight: ["300", "400", "500"] });

const { partner1, partner2 } = wedding.couple;

/** The live address, so link previews (WhatsApp, iMessage, Facebook…) can load the share image. */
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const shareTitle = `💌 ${partner1.en} and ${partner2.en} Wedding Invitation · دعوة عقد قران ${partner1.ar} و${partner2.ar}`;
const shareText =
  `${wedding.inviteLine.ar} · ` +
  `${formatDate("ar", wedding.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} ${wedding.timeLabel.ar} · ` +
  `${wedding.venue.name.ar}، ${wedding.city.ar}. اضغطوا لفتح الظرف وتأكيد حضوركم ✨`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${partner1.en} and ${partner2.en} Wedding Invitation`,
  description: shareText,
  openGraph: {
    title: shareTitle,
    description: shareText,
    url: "/",
    siteName: `${partner1.en} & ${partner2.en}`,
    locale: "ar_EG",
    alternateLocale: ["en_GB"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareText,
  },
};

export const viewport: Viewport = {
  themeColor: "#f4f0e7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [cinzel, jost, amiri, hafs, ruqaa, tajawal].map((f) => f.variable).join(" ");
  return (
    <html
      lang={wedding.defaultLang}
      dir={wedding.defaultLang === "ar" ? "rtl" : "ltr"}
      data-theme={wedding.theme}
      className={`${fonts} antialiased`}
    >
      <body className="linen">{children}</body>
    </html>
  );
}
