"use client";

import { motion, type Variants } from "framer-motion";
import type { Lang } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { formatDate } from "@/lib/format";
import { Divider, GeoBand, GoldDust, HangingBlooms, MosqueSkyline, NameWreath } from "./Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;
/** Speed of the staggered entrance: lower is quicker. */
const PACE = 0.6;
const item: Variants = {
  // `transform` as one string (not `y`) lets the browser run it off the main thread
  hidden: { opacity: 0, transform: "translateY(14px)" },
  show: (d: number) => ({ opacity: 1, transform: "translateY(0px)", transition: { duration: 0.9, delay: d * PACE, ease } }),
};

function HangingFlowers({
  chain,
  size,
  className,
  delay,
  tone = "ivory",
}: {
  chain: number;
  size: number;
  className: string;
  delay: number;
  tone?: "ivory" | "blush";
}) {
  return (
    <motion.div
      className={`pointer-events-none absolute top-[20px] flex flex-col items-center ${className}`}
      variants={{ hidden: { transform: "translateY(-120px)", opacity: 0 }, show: { transform: "translateY(0px)", opacity: 1, transition: { duration: 1.5, delay, ease } } }}
    >
      <div className="swing flex flex-col items-center" style={{ animationDelay: `${-delay * 3}s` }}>
        <span className="w-px bg-accent/60" style={{ height: chain }} />
        <div style={{ width: size }} className="-mt-px">
          <HangingBlooms tone={tone} className="w-full" />
        </div>
      </div>
    </motion.div>
  );
}

export function Hero({ lang, revealed }: { lang: Lang; revealed: boolean }) {
  const state = revealed ? "show" : "hidden";
  const { partner1, partner2 } = wedding.couple;
  const date = formatDate(lang, wedding.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <motion.header initial="hidden" animate={state} className="relative flex min-h-svh flex-col items-center overflow-hidden">
      <motion.div
        className="absolute inset-x-0 top-0 text-accent/70"
        variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 1.2 } } }}
      >
        <GeoBand className="w-full" />
      </motion.div>
      {/* warm light that comes on as the envelope opens */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 70% 45% at 50% 42%, rgb(255 255 255 / 0.7), transparent 70%)" }}
        variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 2.5, delay: 0.2 } } }}
      />
      {revealed && <GoldDust count={12} />}
      <HangingFlowers className="start-[5%]" chain={20} size={48} delay={0.1} />
      <HangingFlowers className="end-[5%]" chain={50} size={44} delay={0.3} tone="blush" />
      <div className="hidden lg:block">
        <HangingFlowers className="start-[21%]" chain={90} size={50} delay={0.5} tone="blush" />
        <HangingFlowers className="end-[21%]" chain={26} size={58} delay={0.7} />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 pb-[46vw] pt-24 text-center sm:pb-72 lg:pb-80">
        <motion.p custom={0.3} variants={item} className="font-quran text-[25px] leading-loose text-accent md:text-[30px]" lang="ar" dir="rtl">
          {wedding.bismillah}
        </motion.p>
        <motion.p custom={0.6} variants={item} className="eyebrow mt-4 max-w-[17rem] rtl:mt-5 leading-[2.1] rtl:max-w-[21rem] rtl:text-[17px] rtl:leading-[1.9]">
          {wedding.inviteLine[lang]}
        </motion.p>
        {/* the block is as tall as the wreath, so the wreath never touches the lines above and below */}
        <div className="relative mt-5 flex min-h-[min(66vw,262px)] flex-col items-center justify-center md:min-h-[350px]">
        <NameWreath
          play={revealed}
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[min(84vw,330px)] -translate-x-1/2 -translate-y-1/2 text-accent/75 md:size-[440px]"
        />
        <h1 className="relative font-names text-[44px] leading-none text-ink rtl:text-[68px] rtl:leading-[1.15] md:text-6xl md:rtl:text-[84px]">
          <motion.span custom={0.9} variants={item} className="block">
            {partner1[lang]}
          </motion.span>
          <motion.span custom={1.2} variants={item} className="my-2 block font-display text-lg text-accent rtl:text-2xl">
            &amp;
          </motion.span>
          <motion.span custom={1.5} variants={item} className="block">
            {partner2[lang]}
          </motion.span>
        </h1>
        </div>
        <motion.div custom={1.9} variants={item}>
          <Divider className="mt-5" />
        </motion.div>
        <motion.p custom={2.1} variants={item} className="mt-5 text-sm tracking-[0.1em] text-ink/85 rtl:text-lg" suppressHydrationWarning>
          {date}
        </motion.p>
        <motion.p custom={2.2} variants={item} className="mt-1 text-xs tracking-[0.12em] text-muted rtl:text-sm">
          {wedding.hijri[lang]}
        </motion.p>
        <motion.p custom={2.35} variants={item} className="mt-3 font-display text-base text-accent rtl:text-xl">
          {wedding.timeLabel[lang]}
        </motion.p>
        <motion.p custom={2.5} variants={item} className="eyebrow mt-3">
          {wedding.venue.name[lang]} · {wedding.city[lang]}
        </motion.p>
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-xl px-2 lg:max-w-2xl"
        variants={{ hidden: { transform: "translateY(50px)", opacity: 0 }, show: { transform: "translateY(0px)", opacity: 1, transition: { duration: 1.3, delay: 0.15, ease } } }}
      >
        <MosqueSkyline className="w-full" />
      </motion.div>
    </motion.header>
  );
}
