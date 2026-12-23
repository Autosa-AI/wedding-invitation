import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { Divider, GeoBand, GoldDust, LivePattern, Flower } from "./Ornaments";

export function Footer({ lang, t }: { lang: Lang; t: UI }) {
  const { dua } = wedding;
  return (
    <footer className="linen-deep relative overflow-hidden pb-28 text-center text-on-deep">
      <LivePattern className="text-accent" base={0.1} glow={0.4} />
      <GoldDust count={10} />
      <div className="relative text-accent/60">
        <GeoBand className="w-full" />
      </div>
      <div className="relative px-6 pt-14">
        <Flower className="!size-4" />
        <p className="mt-6 font-names text-[30px] rtl:text-[44px]">
          {wedding.couple.partner1[lang]} &amp; {wedding.couple.partner2[lang]}
        </p>
        <Divider className="mt-5" />
        <p className="mt-8 whitespace-nowrap font-display text-[clamp(15px,5.2vw,26px)] leading-loose text-on-deep" lang="ar" dir="rtl">
          {dua.text}
        </p>
        {lang === "en" && <p className="mx-auto mt-3 max-w-xs text-sm italic leading-relaxed text-on-deep/75">“{dua.translation}”</p>}
        <p className="mt-2 text-[11px] tracking-[0.15em] text-accent rtl:text-sm">{dua.source[lang]}</p>
        {wedding.contactEmail && (
          <>
            <p className="eyebrow mt-10 !text-on-deep/70">{t.contact}</p>
            <a href={`mailto:${wedding.contactEmail}`} className="mt-2 inline-block text-sm underline underline-offset-4">
              {wedding.contactEmail}
            </a>
          </>
        )}
      </div>
    </footer>
  );
}
