"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { CornerFlowers } from "./Ornaments";
import { Heading, Reveal, Section } from "./Section";

export function Faq({ lang, t }: { lang: Lang; t: UI }) {
  const [open, setOpen] = useState<number | null>(0);
  if (wedding.faq.length === 0) return null;
  return (
    <Section id="faq">
      <Heading eyebrow={t.faqEyebrow} title={t.faqTitle} />
      <Reveal delay={0.1} className="frame relative mt-10 px-6 py-4">
        <ul className="divide-y divide-line">
          {wedding.faq.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={i}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 py-5 text-start"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="font-display text-[15px] leading-snug text-ink rtl:text-lg">{f.q[lang]}</span>
                  <motion.span
                    aria-hidden
                    className="size-1.5 shrink-0 bg-accent"
                    animate={{ rotate: isOpen ? 135 : 45, scale: isOpen ? 1.3 : 1 }}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm leading-relaxed text-muted rtl:text-[15px]">{f.a[lang]}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <CornerFlowers />
      </Reveal>
    </Section>
  );
}
