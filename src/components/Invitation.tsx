"use client";

import { memo, useEffect, useRef, useState } from "react";
import { useBrowserValue, usePauseOffscreen } from "@/lib/browser";
import { isLang, ui, type Lang, type UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { LanguagePicker, MusicButton } from "./Controls";
import { GeoPattern } from "./Ornaments";
import { Ayah } from "./Ayah";
import { Countdown } from "./Countdown";
import { Envelope } from "./Envelope";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { RsvpForm } from "./RsvpForm";
import { Schedule } from "./Schedule";
import { Story } from "./Story";
import { Venue } from "./Venue";

/** Everything below the hero. Memoised, so opening the envelope never re-renders it. */
const Sections = memo(function Sections({ lang, t, guest }: { lang: Lang; t: UI; guest: string | null }) {
  return (
    <>
      <Ayah lang={lang} t={t} />
      <Countdown lang={lang} t={t} />
      <Venue lang={lang} t={t} />
      <Schedule lang={lang} t={t} />
      <Story lang={lang} t={t} />
      <Faq lang={lang} t={t} />
      <RsvpForm lang={lang} t={t} guest={guest} />
    </>
  );
});
const PageFooter = memo(Footer);

/**
 * The whole invitation. Personal links work through the URL:
 *   /?to=Sarah%20%26%20Ahmed   → "Dear Sarah & Ahmed", name prefilled in the RSVP
 *   /?lang=ar                  → opens in Arabic
 */
export function Invitation() {
  // The personal link is read in the browser, so the page itself stays static and fast.
  const search = useBrowserValue<string | null>(() => window.location.search, null);
  const params = new URLSearchParams(search ?? "");
  const ready = search !== null;
  const guest = params.get("to")?.trim().slice(0, 80) || null;
  const linkLang = params.get("lang");
  const [chosenLang, setLang] = useState<Lang | null>(null);
  const lang: Lang = chosenLang ?? (isLang(linkLang) ? linkLang : wedding.defaultLang);
  const [revealed, setRevealed] = useState(false);
  const [envelopeGone, setEnvelopeGone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hasMusic, setHasMusic] = useState(Boolean(wedding.music));
  const audio = useRef<HTMLAudioElement>(null);

  usePauseOffscreen("main > *, footer");

  const t = ui[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    document.body.style.overflow = envelopeGone ? "" : "hidden";
  }, [envelopeGone]);

  function startMusic() {
    const a = audio.current;
    if (!a) return;
    a.volume = 0.55;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
        // No file (or an unsupported one): hide the music button.
        if (a.error || a.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) setHasMusic(false);
      });
  }

  function toggleMusic() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) startMusic();
    else {
      a.pause();
      setPlaying(false);
    }
  }

  return (
    <div dir={dir} lang={lang}>
      {wedding.music && <audio ref={audio} src={wedding.music} loop preload="none" onError={() => setHasMusic(false)} />}

      {/* wide screens: the floral pattern fills the margins beside the invitation */}
      <div aria-hidden className="side-pattern pointer-events-none fixed inset-0 -z-10 hidden text-accent lg:block">
        <GeoPattern size={120} className="h-full w-full opacity-[0.16]" />
      </div>

      <LanguagePicker lang={lang} onChange={setLang} />

      {!envelopeGone && (
        <Envelope
          t={t}
          lang={lang}
          guest={guest}
          seal={wedding.couple.seal}
          ready={ready}
          onOpen={startMusic}
          onReveal={() => setRevealed(true)}
          onDone={() => setEnvelopeGone(true)}
        />
      )}

      {revealed && hasMusic && <MusicButton playing={playing} onToggle={toggleMusic} t={t} />}

      <main aria-hidden={!revealed} className="overflow-x-clip">
        <Hero lang={lang} revealed={revealed} />
        <Sections lang={lang} t={t} guest={guest} />
      </main>
      <PageFooter lang={lang} t={t} />
    </div>
  );
}
