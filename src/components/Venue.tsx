"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import type { Lang, UI } from "@/config/i18n";
import { LOCALES } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { downloadCalendarFile } from "@/lib/format";
import { Heading, Reveal, Section } from "./Section";

const pill =
  "group relative flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full px-6 text-[11px] font-medium uppercase tracking-[0.22em] transition duration-300 hover:-translate-y-0.5 active:translate-y-0 rtl:text-[15px]";

/** A band of light that crosses a button on hover. */
function Shine() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[300%]"
    />
  );
}

function MosqueIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
      <path d="M7 20v-7a5 5 0 0 1 10 0v7M4 20h16M3 20V9l1.2-2L5.4 9v11M18.6 20V9l1.2-2L21 9v11M12 8V5.5M10.5 20v-3a1.5 1.5 0 0 1 3 0v3" />
    </svg>
  );
}

export function Venue({ lang, t }: { lang: Lang; t: UI }) {
  const { venue } = wedding;
  const [active, setActive] = useState(0);
  const q = encodeURIComponent(venue.mapQuery);
  const hl = LOCALES[lang].slice(0, 2);
  const photo = venue.photos[active];

  return (
    <Section id="venue">
      <Heading eyebrow={t.venueEyebrow} title={venue.name[lang]} />

      {photo && (
        <Reveal delay={0.1} className="arch-wrap relative mt-10">
          <div className="arch relative aspect-[4/5] w-full overflow-hidden bg-band">
            <AnimatePresence initial={false}>
              <motion.div
                key={active}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
              >
                <Image src={photo.src} alt={photo.alt[lang]} fill sizes="(max-width: 640px) 100vw, 512px" placeholder="blur" className="object-cover" />
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      )}

      {venue.photos.length > 1 && (
        <div className="-mx-5 mt-4 flex snap-x gap-2.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none]" aria-label={t.photos}>
          {venue.photos.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={p.alt[lang]}
              aria-pressed={i === active}
              className={`arch-wrap w-[22%] shrink-0 snap-start transition-opacity ${i === active ? "opacity-100" : "opacity-55 hover:opacity-85"}`}
            >
              <div className="arch relative aspect-[3/4] overflow-hidden bg-band">
                <Image src={p.src} alt="" fill sizes="120px" className="object-cover" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* map card */}
      <Reveal delay={0.1} className="mt-8">
        <div className="overflow-hidden rounded-[26px] bg-bg shadow-[0_28px_56px_-30px_rgb(29_41_70/0.5)] ring-1 ring-accent/30">
          <iframe
            title={venue.name[lang]}
            src={`https://maps.google.com/maps?q=${q}&hl=${hl}&z=15&output=embed`}
            className="block aspect-[4/3] w-full [filter:saturate(0.6)_sepia(0.12)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="flex items-center gap-3.5 border-t border-accent/20 px-4 py-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-deep text-accent shadow-inner">
              <MosqueIcon />
            </span>
            <div className="min-w-0 text-start">
              <p className="font-display text-base leading-snug text-ink rtl:text-lg">{venue.name[lang]}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted rtl:text-sm">{venue.address[lang]}</p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.15} className="mt-5 grid gap-3 sm:grid-cols-2">
        <a className={`${pill} bg-deep text-on-deep shadow-[0_14px_28px_-14px_rgb(29_41_70/0.65)]`} href={venue.mapsLink || `https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">
          <Shine />
          <span className="grid size-8 place-items-center rounded-full bg-accent/25 text-accent">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
          </span>
          {t.directions}
        </a>
        <button type="button" className={`${pill} border border-accent/50 bg-bg/70 text-ink hover:border-accent hover:bg-accent/10`} onClick={downloadCalendarFile}>
          <Shine />
          <span className="grid size-8 place-items-center rounded-full bg-accent/15 text-accent">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="4" y="5" width="16" height="15" rx="2.5" />
              <path d="M4 10h16M9 3v4M15 3v4M12 13.5v4M10 15.5h4" />
            </svg>
          </span>
          {t.addToCalendar}
        </button>
      </Reveal>
    </Section>
  );
}
