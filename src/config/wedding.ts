import type { StaticImageData } from "next/image";
import type { Lang, Localized } from "./i18n";
import courtyard from "@/assets/mosque/courtyard.jpg";
import entrance from "@/assets/mosque/entrance.jpg";
import hallDoors from "@/assets/mosque/hall-doors.jpg";
import minaret from "@/assets/mosque/minaret.jpg";
import nikahTable from "@/assets/mosque/nikah-table.jpg";
import prayerHall from "@/assets/mosque/prayer-hall.jpg";

/**
 * ✏️  EDIT THIS FILE to change the invitation.
 * Every text has an Arabic (ar) and English (en) version.
 * Leave an optional list empty ([]) and its section disappears.
 */

export type ThemeName = "navy" | "emerald" | "blush";

export const wedding = {
  /** Colour palette: "navy" (navy & gold) | "emerald" (green & gold) | "blush" */
  theme: "navy" as ThemeName,
  /** Language the invitation opens in. Guests can switch at the top. */
  defaultLang: "ar" as Lang,

  couple: {
    partner1: { ar: "أسامة", en: "Osama" },
    partner2: { ar: "تسنيم", en: "Tasneem" },
    /** Stamped on the wax seal: "flower", "star" (eight-pointed star), "heart", or up to 3 letters */
    seal: "flower",
  },

  bismillah: "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ",
  inviteLine: {
    ar: "يتشرّفان بدعوتكم لحضور حفل عقد قرانهما",
    en: "Request the honour of your presence at their Nikah",
  } as Localized,

  /** The Quranic verse shown under the names */
  ayah: {
    /** King Fahd Complex (QPC) Hafs text, encoded for the Uthmanic Hafs font; ends with the verse number. */
    text: "وَمِنۡ ءَايَٰتِهِۦٓ أَنۡ خَلَقَ لَكُم مِّنۡ أَنفُسِكُمۡ أَزۡوَٰجٗا لِّتَسۡكُنُوٓاْ إِلَيۡهَا وَجَعَلَ بَيۡنَكُم مَّوَدَّةٗ وَرَحۡمَةًۚ إِنَّ فِي ذَٰلِكَ لَأٓيَٰتٖ لِّقَوۡمٖ يَتَفَكَّرُونَ ٢١",
    reference: { ar: "سورة الروم · الآية ٢١", en: "Surah Ar-Rum · 30:21" } as Localized,
    translation:
      "And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy. Indeed in that are signs for a people who give thought.",
  },

  /** The Prophet's ﷺ dua for newlyweds, shown in the footer */
  dua: {
    text: "بَارَكَ اللَّهُ لَكُمَا، وَبَارَكَ عَلَيْكُمَا، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    translation: "May Allah bless you both, shower His blessings upon you, and unite you in goodness.",
    source: { ar: "رواه أبو داود والترمذي", en: "Abu Dawud & At-Tirmidhi" } as Localized,
  },

  /**
   * Used for the countdown and the calendar file: roughly when Isha ends,
   * with Cairo's UTC offset (+02:00 in March).
   */
  date: "2027-03-11T19:30:00+02:00",
  timeZone: "Africa/Cairo",
  /** Shown instead of a clock time */
  timeLabel: { ar: "بعد صلاة العشاء", en: "After Isha prayer" } as Localized,
  /** Hijri date as you want it written (local moon sighting can shift it by a day) */
  hijri: { ar: "٣ شوال ١٤٤٨ هـ", en: "3 Shawwal 1448 AH" } as Localized,
  durationHours: 2,
  city: { ar: "القاهرة الجديدة", en: "New Cairo" } as Localized,

  venue: {
    name: { ar: "مسجد الحسن", en: "Al-Hassan Mosque" } as Localized,
    address: {
      ar: "التجمع الأول، القاهرة الجديدة، محافظة القاهرة",
      en: "New Cairo 1, Cairo Governorate, Egypt",
    } as Localized,
    /** What the embedded map searches for (a Google plus code is the most precise) */
    mapQuery: "2FJC+M9J مسجد الحسن, New Cairo 1, Cairo Governorate",
    /** Opened by the “Get directions” button */
    mapsLink: "https://maps.app.goo.gl/GPnNBFEgKLT6JeXb6",
    /** First photo is the large one; the rest scroll beneath it */
    photos: [
      { src: minaret, alt: { ar: "مئذنة المسجد", en: "The mosque's minaret" } },
      { src: entrance, alt: { ar: "مدخل المسجد", en: "The mosque entrance" } },
      { src: prayerHall, alt: { ar: "قاعة الصلاة", en: "The prayer hall" } },
      { src: hallDoors, alt: { ar: "الواجهة الزجاجية للقاعة", en: "The hall's glass doors" } },
      { src: courtyard, alt: { ar: "ساحة المسجد", en: "The mosque courtyard" } },
      { src: nikahTable, alt: { ar: "طاولة عقد القران", en: "The Nikah table" } },
    ] as { src: StaticImageData; alt: Localized }[],
  },

  schedule: [
    {
      time: { ar: "أذان العشاء", en: "At the Adhan" },
      title: { ar: "صلاة العشاء", en: "Isha Prayer" },
      text: { ar: "نصلّي العشاء جماعةً في المسجد", en: "We pray Isha together in congregation" },
    },
    {
      time: { ar: "بعد الصلاة", en: "After the prayer" },
      title: { ar: "عقد القران", en: "Katb Al-Kitab" },
      text: {
        ar: "توقيع عقد الزواج بحضور المأذون والشهود",
        en: "The signing of the marriage contract before the ma'zoun and witnesses",
      },
    },
    {
      time: { ar: "ثم", en: "Then" },
      title: { ar: "الدعاء للعروسين", en: "Dua for the Couple" },
      text: { ar: "نجتمع على الدعاء بالبركة والتوفيق", en: "Together we pray for blessing and happiness" },
    },
    {
      time: { ar: "ختاماً", en: "Finally" },
      title: { ar: "التهاني والضيافة", en: "Congratulations & Refreshments" },
      text: { ar: "نسعد بتهانيكم ومشاركتكم فرحتنا", en: "Share your congratulations and our joy" },
    },
  ] as { time: Localized; title: Localized; text: Localized }[],

  /** Optional milestones, e.g. { when, title, text }. Empty hides the section. */
  story: [] as { when: Localized; title: Localized; text: Localized }[],

  faq: [
    {
      q: { ar: "ما اللباس المناسب؟", en: "What should I wear?" },
      a: {
        ar: "نرجو الالتزام باللباس المحتشم اللائق بحرمة المسجد، ونرجو من الأخوات إحضار غطاء الرأس.",
        en: "Please wear modest attire suitable for the mosque. Sisters are kindly asked to bring a headscarf.",
      },
    },
    {
      q: { ar: "متى يُفضَّل الوصول؟", en: "When should I arrive?" },
      a: {
        ar: "يُفضَّل الحضور قبل أذان العشاء لأداء الصلاة جماعةً معنا.",
        en: "Please arrive before the Isha Adhan so we can pray together.",
      },
    },
  ] as { q: Localized; a: Localized }[],

  /** Shown in the footer for guests' questions. Leave "" to hide. */
  contactEmail: "",

  rsvp: {
    /** Last day to reply */
    deadline: "2027-02-25",
    /** Max people per reply, including the guest */
    maxGuests: 6,
    askDietary: false,
    /** Show an (optional) email field in the reply form */
    askEmail: false,
  },

  /** Short sound played while the envelope opens, timed to its animation. "" = none. */
  openingSound: "/envelope-open.mp3",

  /**
   * Optional background sound (for example a nasheed you have the rights to).
   * Put the mp3 in /public and write its path, e.g. "/nasheed.mp3". "" = none.
   */
  music: "",
};
