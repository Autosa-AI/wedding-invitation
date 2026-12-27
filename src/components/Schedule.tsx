"use client";

import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/format";
import { CornerBlossoms, Flower, LivePattern } from "./Ornaments";
import { Reveal } from "./Section";

export function Schedule({ lang, t }: { lang: Lang; t: UI }) {
  if (wedding.schedule.length === 0) return null;
  const date = formatDate(lang, wedding.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return (
    <section id="schedule" className="bg-band/70 px-8 py-16 sm:px-5 md:py-24">
      <Reveal className="arch-wrap relative mx-auto max-w-lg">
        {/* the arch's shadow, on a still copy so the moving light never redraws it */}
        <div aria-hidden className="absolute inset-0 drop-shadow-[0_20px_25px_rgb(0_0_0/0.18)]">
          <div className="arch absolute inset-0 bg-deep" />
        </div>
        <div className="arch linen-deep relative px-8 pb-14 pt-[30cqw] text-center text-on-deep md:px-12">
          <LivePattern className="text-accent" base={0.13} glow={0.5} />
          <div className="relative">
            <Flower className="!size-4" />
            <p className="eyebrow mt-3 !text-on-deep/70">{t.scheduleEyebrow}</p>
            <h2 className="mt-2 font-display text-[24px] leading-snug md:text-3xl rtl:text-[28px]" suppressHydrationWarning>
              {date}
            </h2>
            <p className="mt-1 text-xs tracking-[0.12em] text-on-deep/60 rtl:text-sm">{wedding.hijri[lang]}</p>
            <ol className="mt-10">
              {wedding.schedule.map((e, i) => (
                <li key={i}>
                  {i > 0 && <span aria-hidden className="mx-auto my-6 block h-8 w-px bg-on-deep/25" />}
                  <Reveal delay={0.05}>
                    <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-accent rtl:text-sm">{e.time[lang]}</p>
                    <h3 className="mx-auto mt-2 max-w-xs font-display text-lg leading-snug rtl:text-2xl">{e.title[lang]}</h3>
                    <p className="mx-auto mt-2 max-w-[17rem] text-sm leading-relaxed text-on-deep/75 rtl:text-[15px]">{e.text[lang]}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex justify-center">
              <Flower />
            </div>
          </div>
        </div>
        <CornerBlossoms corner="bottom-start" />
        <CornerBlossoms corner="bottom-end" />
      </Reveal>
    </section>
  );
}
