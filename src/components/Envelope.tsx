"use client";

import { memo, useEffect, useRef, useState } from "react";
import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { useOpeningSound } from "@/lib/browser";
import { Divider, GeoPattern, GoldDust, Flower, WaxSeal } from "./Ornaments";

/**
 * Opening sequence. One tap adds the class `is-opening`, and the "Opening the
 * envelope" keyframes in globals.css play the whole timeline:
 *   crack   → the seal glints white, cracks, and its halves fall away; the flap lifts
 *   rise    → the invitation card slides up out of the pocket in white light
 *   forward → the envelope drops away and the card comes forward
 *   flash   → clear white light fills the screen, then fades to reveal the invitation
 * Every piece is on the page before the tap, and only transform and opacity move,
 * so nothing is built or drawn midway, even on a slow phone.
 *
 * These two moments (ms) must match the keyframe timings in globals.css.
 */
const REVEAL_AT = 2150;
const DONE_AT = 2850;

const SEAL = "absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2";
const CARD = "absolute left-1/2 top-[25%] aspect-[5/7] w-[min(74vw,340px)] -translate-x-1/2";
const CRACK_LEFT = "polygon(0 0, 53% 0, 46% 18%, 56% 37%, 45% 58%, 55% 78%, 48% 100%, 0 100%)";
const CRACK_RIGHT = "polygon(53% 0, 100% 0, 100% 100%, 48% 100%, 55% 78%, 45% 58%, 56% 37%, 46% 18%)";
const CRACK_LINE = "M53 0 L46 18 L56 37 L45 58 L55 78 L48 100";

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
  return {
    x: Math.round(Math.cos(a) * d),
    y: Math.round(Math.sin(a) * d),
    delay: Math.round(rnd(i, 7) * 300),
    size: Math.round((2 + rnd(i, 8) * 3) * 6),
  };
});
/** Rays of light as one shape that fades outwards by itself, so it needs no mask. */
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const at = (deg: number) => `${(50 + 50 * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(50 + 50 * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
  return `M50 50L${at(i * 15)}L${at(i * 15 + 4.5)}Z`;
}).join("");

/** A still copy of a paper shape that casts the shadow, so the light moving on the real one never redraws it. */
function EnvelopeShadow({ shape }: { shape: "env-pocket" | "env-flap" }) {
  return (
    <div aria-hidden className="env-shadow absolute inset-0">
      <div className={`${shape} absolute inset-0`} />
    </div>
  );
}

/** The invitation card that comes out of the envelope. */
const InviteCard = memo(function InviteCard({ lang }: { lang: Lang }) {
  const { partner1, partner2 } = wedding.couple;
  return (
    <div className="env-card relative h-full w-full overflow-hidden rounded-[3px] bg-[#fffdf8] shadow-[0_30px_60px_-25px_rgb(40_30_10/0.45),0_0_0_1px_rgb(0_0_0/0.03)]">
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
    </div>
  );
});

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
  const [opening, setOpening] = useState(false);
  const playSound = useOpeningSound(wedding.openingSound);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  function open() {
    if (opening) return;
    setOpening(true);
    onOpen();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) playSound();
    timers.current = [window.setTimeout(onReveal, reduce ? 0 : REVEAL_AT), window.setTimeout(onDone, reduce ? 300 : DONE_AT)];
  }

  const idle = ready && !opening;
  const whenIdle = `transition-opacity duration-300 ${idle ? "opacity-100" : "opacity-0"}`;

  return (
    <div className={`env-root env-body fixed inset-0 z-40 overflow-hidden ${opening ? "is-opening" : ""}`} onClick={open} role="dialog" aria-label={t.tapSeal}>
      {/* ---------------- the envelope (drops away once the card is out) ---------------- */}
      <div className="env-paper env-body absolute inset-0">
        {/* clear white light inside the envelope */}
        <div
          className="env-glow absolute inset-0"
          style={{ background: "radial-gradient(ellipse 70% 40% at 50% 40%, #fff 0%, rgb(255 255 255 / 0.85) 35%, rgb(255 255 255 / 0) 72%)" }}
        />

        {/* the card, inside the envelope until it rises */}
        <div aria-hidden className={`env-card-in ${CARD} z-[1]`}>
          <InviteCard lang={lang} />
        </div>

        {/* front pocket */}
        <div className="env-front absolute inset-0 z-[2]">
          <EnvelopeShadow shape="env-pocket" />
          <div className="env-pocket absolute inset-0">
            <GeoPattern emboss size={96} className="absolute inset-0 h-full w-full opacity-30" />
            <div className="shimmer absolute inset-0 opacity-60" style={{ animationDelay: "0.6s" }} />
          </div>
        </div>

        {/* guest name */}
        <div className={`absolute inset-x-0 top-[66%] z-[3] px-8 text-center ${whenIdle}`}>
          {guest && (
            <>
              <p className="eyebrow">{t.dear}</p>
              <p className="mt-2 font-names text-2xl text-ink/80 rtl:text-4xl">{guest}</p>
            </>
          )}
        </div>

        {/* top flap */}
        <div className="env-lift absolute inset-x-0 top-0 z-[4] h-[47%] origin-top">
          <EnvelopeShadow shape="env-flap" />
          <div className="env-flap absolute inset-0">
            <GeoPattern emboss size={96} className="absolute inset-0 h-full w-full opacity-80" />
            <div className="shimmer absolute inset-0" />
          </div>
        </div>

        {/* soft white halo behind the seal while waiting */}
        <div className={`${SEAL} z-[5] size-52 rounded-full ${whenIdle}`}>
          <div className="halo h-full w-full rounded-full" style={{ background: "radial-gradient(circle, rgb(255 255 255 / 0.95), rgb(255 255 255 / 0) 65%)" }} />
        </div>

        {/* the wax seal */}
        <button
          type="button"
          aria-label={t.tapSeal}
          className={`${SEAL} z-10 size-28 cursor-pointer rounded-full outline-none transition-[scale,opacity] duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:ring-2 focus-visible:ring-accent md:size-32 ${
            ready ? "scale-100 opacity-100" : "scale-[0.6] opacity-0"
          } ${idle ? "hover:scale-105" : ""}`}
        >
          <span className="env-press absolute inset-0">
            <span
              className="env-seal-shadow absolute -inset-[9%] translate-y-[5%] rounded-full"
              style={{ background: "radial-gradient(closest-side, rgb(80 60 30 / 0.26) 72%, rgb(80 60 30 / 0.1) 86%, rgb(80 60 30 / 0) 100%)" }}
            />
            {[CRACK_LEFT, CRACK_RIGHT].map((clip, i) => (
              <span
                key={clip}
                className="env-half absolute inset-0"
                style={{ clipPath: clip, transformOrigin: i === 0 ? "30% 80%" : "70% 80%", "--dir": i === 0 ? -1 : 1 } as React.CSSProperties}
              >
                <WaxSeal symbol={seal} className="h-full w-full" />
              </span>
            ))}
            {/* white glint along the crack */}
            <span className="env-glint pointer-events-none absolute inset-0 origin-top">
              <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={CRACK_LINE} strokeWidth="13" strokeOpacity="0.18" />
                <path d={CRACK_LINE} strokeWidth="7" strokeOpacity="0.35" />
                <path d={CRACK_LINE} strokeWidth="3" />
              </svg>
            </span>
          </span>
        </button>

        {/* wax chips */}
        {CHIPS.map((c, i) => (
          <span key={i} className={`${SEAL} pointer-events-none z-10`}>
            <span
              className="env-chip block rounded-[40%] bg-wax"
              style={{ width: c.size, height: c.size * 0.8, "--x": `${c.x}px`, "--y": `${c.y}px`, "--r": `${c.rotate}deg` } as React.CSSProperties}
            />
          </span>
        ))}

        {/* prompt */}
        <div className={`absolute inset-x-0 bottom-[6%] z-[3] text-center ${whenIdle}`}>
          <p className="eyebrow pulse-soft rtl:text-sm">{t.tapSeal}</p>
        </div>
      </div>

      {idle && <GoldDust count={14} />}

      {/* ---------------- the card, once it is out of the envelope ---------------- */}
      {/* white rays turning behind the card */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[30%] size-[100vmax] -translate-x-1/2 -translate-y-1/2 sm:size-[150vmax]">
        <svg viewBox="0 0 100 100" className="env-rays block h-full w-full">
          <defs>
            <radialGradient id="env-rays-fade" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="36">
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={RAYS} fill="url(#env-rays-fade)" />
        </svg>
      </div>
      {SPARKLES.map((s, i) => (
        <span key={i} className={`pointer-events-none absolute left-1/2 top-[35%] ${i >= 11 ? "max-sm:hidden" : ""}`}>
          <span
            className="env-spark block rounded-full"
            style={
              {
                width: s.size,
                height: s.size,
                margin: -s.size / 2,
                background: "radial-gradient(closest-side, #fff 18%, rgb(255 255 255 / 0.55) 34%, rgb(255 255 255 / 0))",
                "--x": `${s.x}px`,
                "--y": `${s.y}px`,
                "--d": `${s.delay}ms`,
              } as React.CSSProperties
            }
          />
        </span>
      ))}
      <div aria-hidden className={`env-card-out ${CARD} pointer-events-none z-30`}>
        <InviteCard lang={lang} />
      </div>

      {/* clear, strong white light */}
      <div className="env-flash pointer-events-none absolute inset-0 z-40 bg-white" />
    </div>
  );
}
