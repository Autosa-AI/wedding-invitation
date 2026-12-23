"use client";

import { motion } from "framer-motion";
import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { CornerBlossoms, Flower, LivePattern } from "./Ornaments";
import { Reveal } from "./Section";

/**
 * Double gold outline in the shape of a mihrab arch.
 * The curved top is an SVG with a fixed 2:1 shape; the straight sides are borders,
 * so the frame keeps its form at any height.
 */
function MihrabFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="arch-wrap relative">
      <div className="arch absolute inset-0 overflow-hidden bg-bg/60">
        <LivePattern className="text-accent" base={0.06} glow={0.35} size={64} />
      </div>
      <svg viewBox="0 0 200 100" className="absolute inset-x-0 top-0 w-full overflow-visible" fill="none" aria-hidden>
        {[
          { d: "M0.5 100V66C0.5 34 64 26.5 100 0.7C136 26.5 199.5 34 199.5 66V100", c: "stroke-accent/70" },
          { d: "M5 100V67.5C5 37.5 66.5 30.5 100 6.5C133.5 30.5 195 37.5 195 67.5V100", c: "stroke-accent/50" },
        ].map((p, i) => (
          <motion.path
            key={i}
            d={p.d}
            className={p.c}
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.8, delay: i * 0.25, ease: "easeInOut" }}
          />
        ))}
      </svg>
      <div aria-hidden className="absolute inset-x-0 bottom-0 top-[50cqw] border-x border-b border-accent/70">
        <div className="absolute inset-x-[2.5cqw] bottom-[2.5cqw] top-0 border-x border-b border-accent/50" />
      </div>
      <div className="relative">{children}</div>
      <CornerBlossoms corner="bottom-start" />
      <CornerBlossoms corner="bottom-end" />
    </div>
  );
}

/** The Quranic verse on marriage. */
export function Ayah({ lang, t }: { lang: Lang; t: UI }) {
  const { ayah } = wedding;
  return (
    <section id="ayah" className="px-8 py-14 sm:px-5 md:py-20">
      <Reveal className="mx-auto max-w-md">
        <MihrabFrame>
          <div className="px-8 pb-14 pt-[27cqw] text-center">
            <Flower className="!size-4" />
            <p className="eyebrow mt-3">{t.verse}</p>
            <p className="mt-6 font-quran text-[24px] leading-[2.15] text-ink md:text-[28px]" lang="ar" dir="rtl">
              <span className="font-display text-accent">﴿</span>&nbsp;{ayah.text}&nbsp;<span className="font-display text-accent">﴾</span>
            </p>
            <p className="mt-4 text-xs tracking-[0.15em] text-accent rtl:text-sm">{ayah.reference[lang]}</p>
            {lang === "en" && <p className="mx-auto mt-6 max-w-xs text-sm italic leading-relaxed text-muted">“{ayah.translation}”</p>}
          </div>
        </MihrabFrame>
      </Reveal>
    </section>
  );
}
