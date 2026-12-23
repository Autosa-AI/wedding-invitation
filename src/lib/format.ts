import { LOCALES, type Lang } from "@/config/i18n";
import { wedding } from "@/config/wedding";

export function formatDate(lang: Lang, iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(LOCALES[lang], { timeZone: wedding.timeZone, ...opts }).format(new Date(iso));
}

export function formatNumber(lang: Lang, n: number, minDigits = 1) {
  return new Intl.NumberFormat(LOCALES[lang], { minimumIntegerDigits: minDigits, useGrouping: false }).format(n);
}

function icsStamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsEscape(s: string) {
  return s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
}

/** Downloads an .ics file so guests can save the date in any calendar app. */
export function downloadCalendarFile() {
  const start = new Date(wedding.date);
  const end = new Date(start.getTime() + wedding.durationHours * 3_600_000);
  const { partner1, partner2 } = wedding.couple;
  const names = `${partner1.ar} و ${partner2.ar} · ${partner1.en} & ${partner2.en}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    `UID:${icsStamp(start)}-wedding@invitation`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsEscape(`عقد قران ${names} Nikah`)}`,
    `DESCRIPTION:${icsEscape(`${wedding.timeLabel.ar} · ${wedding.timeLabel.en}`)}`,
    `LOCATION:${icsEscape(`${wedding.venue.name.en}, ${wedding.venue.address.en}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "nikah.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
