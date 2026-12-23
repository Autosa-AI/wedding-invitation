import type { Metadata, Viewport } from "next";
import { Amiri, Aref_Ruqaa, Cinzel, Jost, Tajawal } from "next/font/google";
import localFont from "next/font/local";
import { wedding } from "@/config/wedding";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "500", "600"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], weight: ["300", "400", "500"] });
const amiri = Amiri({ variable: "--font-amiri", subsets: ["arabic"], weight: ["400", "700"] });
/** King Fahd Complex Uthmanic Hafs: the typeface of the Madinah Mushaf, used for the Quran text. */
const hafs = localFont({ src: "../assets/fonts/UthmanicHafs.woff2", variable: "--font-hafs", weight: "400", display: "swap" });
const ruqaa = Aref_Ruqaa({ variable: "--font-ruqaa", subsets: ["arabic"], weight: ["400", "700"] });
const tajawal = Tajawal({ variable: "--font-tajawal", subsets: ["arabic"], weight: ["300", "400", "500"] });

const { partner1, partner2 } = wedding.couple;

export const metadata: Metadata = {
  title: `${partner1.en} and ${partner2.en} Wedding Invitation`,
  description: `${partner1.ar} و ${partner2.ar} يتشرفان بدعوتكم · ${partner1.en} & ${partner2.en} · Nikah invitation`,
  openGraph: {
    title: `${partner1.en} and ${partner2.en} Wedding Invitation · ${partner1.ar} و ${partner2.ar}`,
    description: "دعوة عقد قران · اضغط على الختم لفتح الدعوة",
    type: "website",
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
