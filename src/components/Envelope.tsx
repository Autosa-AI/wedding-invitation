"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { Divider, GeoPattern, GoldDust, Flower, WaxSeal } from "./Ornaments";

/**
 * Opening sequence, one step after another:
 *  0 closed   → waiting for a tap
 *  1 crack    → the seal glints white, cracks, and its halves fall away; the flap lifts
 *  2 rise     → the invitation card slides up out of the pocket in white light
 *  3 forward  → the envelope drops away and the card comes forward
 *  4 flash    → clear white light fills the screen
 *  5 leaving  → the light fades to reveal the invitation
 */
const STEPS = { crack: 0, rise: 1150, forward: 2300, flash: 2950, leaving: 3450 } as const;
type Stage = 0 | 1 | 2 | 3 | 4 | 5;

const SEAL = "absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2";
const CRACK_LEFT = "polygon(0 0, 53% 0, 46% 18%, 56% 37%, 45% 58%, 55% 78%, 48% 100%, 0 100%)";
const CRACK_RIGHT = "polygon(53% 0, 100% 0, 100% 100%, 48% 100%, 55% 78%, 45% 58%, 56% 37%, 46% 18%)";
const CRACK_LINE = "M53 0 L46 18 L56 37 L45 58 L55 78 L48 100";
const EASE_SOFT = [0.65, 0, 0.35, 1] as const;

const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 91.7 + salt * 47.3) * 43758.5453;
  return x - Math.floor(x);
};
/** Small wax chips that fly off when the seal breaks. */
const CHIPS = Array.from({ length: 7 }, (_, i) => ({
  x: Math.round((rnd(i, 1) - 0.5) * 120),
  y: Math.round(60 + rnd(i, 2) * 110),
  size: 4 + Math.round(rnd(i, 3) * 6),
  rotate: Math.round((rnd(i, 4) - 0.5) * 540),
}));
/** White sparkles released as the card leaves the envelope. */
const SPARKLES = Array.from({ length: 18 }, (_, i) => {
  const a = -Math.PI / 2 + (rnd(i, 5) - 0.5) * Math.PI * 1.3;
  const d = 90 + rnd(i, 6) * 170;
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d), delay: rnd(i, 7) * 0.5, size: 2 + rnd(i, 8) * 3 };
});

/** A still copy of a paper shape that casts the shadow, so the light moving on the real one never redraws it. */
function EnvelopeShadow({ shape }: { shape: "env-pocket" | "env-flap" }) {
  return (
    <div aria-hidden className="env-shadow absolute inset-0">
      <div className={`${shape} absolute inset-0`} />
    </div>
  );
}

/** The invitation card that comes out of the envelope. */
function InviteCard({ lang }: { lang: Lang }) {
  const { partner1, partner2 } = wedding.couple;
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[3px] bg-[#fffdf8] shadow-[0_30px_60px_-25px_rgb(40_30_10/0.45),0_0_0_1px_rgb(0_0_0/0.03)]">
      <div className="absolute inset-0 text-accent opacity-[0.07]">
        <GeoPattern size={56} className="h-full w-full" />
      </div>
      <div className="absolute inset-[10px] border border-accent/55">
        <div className="absolute inset-[4px] border border-accent/30" />
      </div>
      <div className="relative flex h-full flex-col items-center justify-center px-8 text-center" dir={lang === "ar" ? "rtl" : "ltr"}>
        <Flower className="!size-3.5" />
        <p className="mt-3 font-quran text-[17px] text-accent" lang="ar" dir="rtl">
          {wedding.bismillah}
        </p>
        <p className="mt-5 font-names text-[34px] leading-tight text-ink rtl:text-[46px] rtl:leading-[1.2]">{partner1[lang]}</p>
        <p className="font-display text-base text-accent">&amp;</p>
        <p className="font-names text-[34px] leading-tight text-ink rtl:text-[46px] rtl:leading-[1.2]">{partner2[lang]}</p>
        <Divider className="mt-5" />
      </div>
      <div className="shimmer absolute inset-0 opacity-80" />
    </div>
  );
}

export function Envelope({
  t,
  lang,
  guest,
  seal,
  ready,
  onOpen,
  onReveal,
  onDone,
}: {
  t: UI;
  lang: Lang;
  guest: string | null;
  seal: string;
  ready: boolean;
  onOpen: () => void;
  onReveal: () => void;
  onDone: () => void;
}) {
  const [stage, setStage] = useState<Stage>(0);
  const reduce = useReducedMotion();
  const at = (s: Stage) => stage >= s;

  function open() {
    if (stage !== 0) return;
    onOpen();
    if (reduce) {
      setStage(5);
      onReveal();
      return;
    }
    setStage(1);
    window.setTimeout(() => setStage(2), STEPS.rise);
    window.setTimeout(() => setStage(3), STEPS.forward);
    window.setTimeout(() => setStage(4), STEPS.flash);
    window.setTimeout(() => {
      setStage(5);
      onReveal();
    }, STEPS.leaving);
  }

  const idle = ready && stage === 0;

  return (
    <motion.div
      className="env-body fixed inset-0 z-40 overflow-hidden"
      style={{ perspective: 1400 }}
      animate={{ opacity: at(5) ? 0 : 1 }}
      transition={{ duration: reduce ? 0.25 : 1.1, ease: "easeInOut" }}
      onAnimationComplete={() => at(5) && onDone()}
      onClick={open}
      role="dialog"
      aria-label={t.tapSeal}
    >
      {/* ---------------- the envelope (drops away once the card is out) ---------------- */}
      <motion.div
        className="env-body absolute inset-0"
        initial={false}
        animate={at(3) ? { y: "38vh", opacity: 0 } : at(2) ? { y: "16vh", opacity: 1 } : { y: 0, opacity: 1 }}
        transition={{ duration: at(3) ? 0.9 : 1.2, ease: EASE_SOFT }}
      >
        {/* clear white light inside the envelope */}
        <motion.div
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 70% 40% at 50% 40%, #fff 0%, rgb(255 255 255 / 0.85) 35%, rgb(255 255 255 / 0) 72%)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: at(1) ? 1 : 0 }}
          transition={{ duration: 0.9, delay: 0.45 }}
        />

        {/* the card, inside the envelope until it rises */}
        {!at(3) && (
          <motion.div
            className="absolute left-1/2 top-[25%] z-[1] aspect-[5/7] w-[min(74vw,340px)] -translate-x-1/2"
            initial={false}
            animate={at(2) ? { y: "-30vh", opacity: 1 } : { y: 0, opacity: at(1) ? 1 : 0 }}
            transition={{ y: { duration: 1.25, ease: EASE_SOFT }, opacity: { duration: 0.3, delay: 0.5 } }}
          >
            <InviteCard lang={lang} />
          </motion.div>
        )}

        {/* front pocket */}
        <div className="absolute inset-0 z-[2]">
          <EnvelopeShadow shape="env-pocket" />
          <div className="env-pocket absolute inset-0">
            <GeoPattern emboss size={96} className="absolute inset-0 h-full w-full opacity-30" />
            <div className="shimmer absolute inset-0 opacity-60" style={{ animationDelay: "0.6s" }} />
          </div>
        </div>

        {/* guest name */}
        <motion.div
          className="absolute inset-x-0 top-[66%] z-[3] px-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: idle ? 1 : 0 }}
          transition={{ duration: 0.6 }}
        >
          {guest && (
            <>
              <p className="eyebrow">{t.dear}</p>
              <p className="mt-2 font-names text-2xl text-ink/80 rtl:text-4xl">{guest}</p>
            </>
          )}
        </motion.div>

        {/* top flap */}
        <motion.div
          className="absolute inset-x-0 top-0 z-[4] h-[47%] origin-top will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={at(1) ? { rotateX: -170, opacity: 0 } : { rotateX: 0, opacity: 1 }}
          transition={{
            rotateX: { duration: 1.15, delay: 0.3, ease: [0.55, 0, 0.3, 1] },
            opacity: { duration: 0.35, delay: 0.95 },
          }}
        >
          <EnvelopeShadow shape="env-flap" />
          <div className="env-flap absolute inset-0">
            <GeoPattern emboss size={96} className="absolute inset-0 h-full w-full opacity-80" />
            <div className="shimmer absolute inset-0" />
          </div>
        </motion.div>

        {/* soft white halo behind the seal while waiting */}
        <motion.div
          className={`${SEAL} z-[5] size-52 rounded-full`}
          initial={{ opacity: 0 }}
          animate={{ opacity: idle ? 1 : 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="halo h-full w-full rounded-full" style={{ background: "radial-gradient(circle, rgb(255 255 255 / 0.95), rgb(255 255 255 / 0) 65%)" }} />
        </motion.div>

        {/* the wax seal */}
        <motion.button
          type="button"
          aria-label={t.tapSeal}
          className={`${SEAL} z-10 size-28 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent md:size-32`}
          style={{ filter: "drop-shadow(0 6px 8px rgb(80 60 30 / .28)) drop-shadow(0 1px 1px rgb(80 60 30 / .25))" }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={at(1) ? { scale: [1, 0.88, 1.02], opacity: 1 } : { scale: ready ? 1 : 0.6, opacity: ready ? 1 : 0 }}
          transition={at(1) ? { duration: 0.3, times: [0, 0.45, 1] } : { duration: 0.8, ease: "backOut" }}
          whileHover={stage === 0 ? { scale: 1.05 } : undefined}
        >
          {[CRACK_LEFT, CRACK_RIGHT].map((clip, i) => {
            const dir = i === 0 ? -1 : 1;
            return (
              <motion.span
                key={clip}
                className="absolute inset-0"
                style={{ clipPath: clip, transformOrigin: i === 0 ? "30% 80%" : "70% 80%" }}
                initial={false}
                animate={at(1) ? { x: dir * 46, y: 150, rotate: dir * 38, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                transition={{ duration: 1.05, delay: 0.32, ease: [0.45, 0, 0.8, 0.45] }}
              >
                <WaxSeal symbol={seal} className="h-full w-full" />
              </motion.span>
            );
          })}
          {/* white glint along the crack */}
          {at(1) && (
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <motion.path
                d={CRACK_LINE}
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 4px #fff) drop-shadow(0 0 10px #fff)" }}
                initial={{ pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, opacity: [1, 1, 0] }}
                transition={{ pathLength: { duration: 0.28, delay: 0.08 }, opacity: { duration: 0.6, delay: 0.1, times: [0, 0.5, 1] } }}
              />
            </svg>
          )}
        </motion.button>

        {/* wax chips */}
        {at(1) &&
          CHIPS.map((c, i) => (
            <span key={i} className={`${SEAL} z-10`}>
              <motion.span
                className="block rounded-[40%] bg-wax shadow-sm"
                style={{ width: c.size, height: c.size * 0.8 }}
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: c.x, y: c.y, rotate: c.rotate, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.95, delay: 0.3, ease: [0.3, 0, 0.8, 0.5] }}
              />
            </span>
          ))}

        {/* prompt */}
        <motion.div
          className="absolute inset-x-0 bottom-[6%] z-[3] text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: idle ? 1 : 0 }}
          transition={{ duration: 0.5, delay: idle ? 0.6 : 0 }}
        >
          <p className="eyebrow pulse-soft rtl:text-sm">{t.tapSeal}</p>
        </motion.div>
      </motion.div>

      {idle && <GoldDust count={14} />}

      {/* ---------------- the card, once it is out of the envelope ---------------- */}
      {at(2) && (
        <>
          {/* white rays turning behind the card */}
          <motion.div
            className="rays pointer-events-none absolute left-1/2 top-[30%] size-[110vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform sm:size-[150vmax]"
            initial={{ opacity: 0, scale: 0.4, rotate: 0, y: "0vh" }}
            animate={{ opacity: at(3) ? 0.95 : 0.6, scale: at(3) ? 1 : 0.7, rotate: 40, y: at(3) ? "20vh" : "0vh" }}
            transition={{ duration: 2.2, ease: "easeOut" }}
          />
          {SPARKLES.map((s, i) => (
            <span key={i} className={`pointer-events-none absolute left-1/2 top-[35%] ${i >= 11 ? "max-sm:hidden" : ""}`}>
              <motion.span
                className="block rounded-full bg-white"
                style={{ width: s.size, height: s.size, boxShadow: `0 0 ${s.size * 3}px ${s.size}px rgb(255 255 255 / 0.9)` }}
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: s.x, y: s.y, opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, delay: 0.2 + s.delay, ease: "easeOut" }}
              />
            </span>
          ))}
        </>
      )}
      {at(3) && (
        <motion.div
          className="absolute left-1/2 top-[25%] z-30 aspect-[5/7] w-[min(74vw,340px)] -translate-x-1/2"
          initial={{ y: "calc(-30vh + 16vh)", scale: 1 }}
          animate={at(4) ? { y: "calc(25vh - 50%)", scale: 1.5, opacity: 0.2 } : { y: "calc(25vh - 50%)", scale: 1.1, opacity: 1 }}
          transition={at(4) ? { duration: 0.9, ease: "easeIn" } : { duration: 0.7, ease: EASE_SOFT }}
        >
          <InviteCard lang={lang} />
        </motion.div>
      )}

      {/* clear, strong white light */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-40 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: at(4) ? 1 : 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
    </motion.div>
  );
}
