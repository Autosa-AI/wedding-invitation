"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import { useRef } from "react";
import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { useSecondClock } from "@/lib/browser";
import { formatNumber } from "@/lib/format";
import { CornerFlowers, Flower } from "./Ornaments";
import { Heading, Reveal, Section } from "./Section";

function remaining(target: number, nowSec: number) {
  const ms = Math.max(0, target - nowSec * 1000);
  return {
    done: ms === 0,
    parts: [
      Math.floor(ms / 86_400_000),
      Math.floor(ms / 3_600_000) % 24,
      Math.floor(ms / 60_000) % 60,
      Math.floor(ms / 1000) % 60,
    ],
  };
}

export function Countdown({ lang, t }: { lang: Lang; t: UI }) {
  // The clock only runs in the browser, so server and client markup always match.
  // It rests while the countdown is out of view.
  const box = useRef<HTMLDivElement>(null);
  const now = useSecondClock(useInView(box, { margin: "100px" }));
  const left = now === null ? null : remaining(new Date(wedding.date).getTime(), now);

  const labels = [t.days, t.hours, t.minutes, t.seconds];

  return (
    <Section id="countdown">
      <Reveal className="frame relative px-6 pb-10 pt-12">
        <Heading eyebrow={t.countdownEyebrow} title={t.countdownTitle} />
        {left?.done ? (
          <p className="mt-8 text-center font-display text-2xl text-accent">{t.married}</p>
        ) : (
          <div ref={box} className="mt-8 grid grid-cols-4 divide-x divide-line rtl:divide-x-reverse">
            {labels.map((label, i) => (
              <div key={label} className="flex flex-col items-center px-1">
                <span className="relative block h-10 overflow-hidden font-display text-3xl leading-10 tabular-nums text-ink md:h-12 md:text-4xl md:leading-[3rem]">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={left ? left.parts[i] : "-"}
                      className="block"
                      initial={{ transform: "translateY(-100%)", opacity: 0 }}
                      animate={{ transform: "translateY(0%)", opacity: 1 }}
                      exit={{ transform: "translateY(100%)", opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {left ? formatNumber(lang, left.parts[i], i === 0 ? 1 : 2) : "–"}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="mt-2 text-[8.5px] uppercase tracking-[0.22em] text-muted rtl:text-[13px]">{label}</span>
              </div>
            ))}
          </div>
        )}
        <div className="mt-8 flex justify-center">
          <Flower />
        </div>
        <CornerFlowers />
      </Reveal>
    </Section>
  );
}
