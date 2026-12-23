"use client";

import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { Flower } from "./Ornaments";
import { Heading, Reveal, Section } from "./Section";

export function Story({ lang, t }: { lang: Lang; t: UI }) {
  if (wedding.story.length === 0) return null;
  return (
    <Section id="story">
      <Heading eyebrow={t.storyEyebrow} title={t.storyTitle} />
      <div className="relative mt-12">
        {/* centre line */}
        <span aria-hidden className="absolute inset-y-0 start-1/2 w-px bg-line" />
        <ol>
          {wedding.story.map((m, i) => {
            const onStart = i % 2 === 0;
            return (
              <li key={i} className={`relative grid grid-cols-2 ${i > 0 ? "-mt-16" : ""}`}>
                <Flower className="absolute start-1/2 top-24 -translate-x-1/2 rtl:translate-x-1/2" />
                <Reveal
                  delay={0.05}
                  className={onStart ? "col-start-1 pe-6 text-end" : "col-start-2 ps-6 text-start"}
                >
                  <p className="text-[10px] font-normal uppercase tracking-[0.25em] text-accent rtl:text-sm">{m.when[lang]}</p>
                  <h3 className="mt-2 font-display text-lg leading-snug text-ink">{m.title[lang]}</h3>
                  <p className="mt-3 text-sm leading-[1.75] text-muted">{m.text[lang]}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
