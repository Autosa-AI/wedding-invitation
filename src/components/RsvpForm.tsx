"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useBrowserValue } from "@/lib/browser";
import type { Lang, UI } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { formatDate, formatNumber } from "@/lib/format";
import { CornerFlowers, Flower } from "./Ornaments";
import { Heading, Reveal, Section } from "./Section";

type Reply = {
  id?: string;
  name: string;
  email: string;
  attending: "yes" | "no" | "";
  guests: number;
  dietary: string;
  message: string;
};

const STORAGE_KEY = "wedding-rsvp";
const label = "block text-[10px] font-normal uppercase tracking-[0.28em] text-muted rtl:text-sm";
const field =
  "mt-2 w-full border-0 border-b border-line bg-transparent px-0 py-2 text-[15px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-0";

export function RsvpForm({ lang, t, guest }: { lang: Lang; t: UI; guest: string | null }) {
  // A reply sent earlier from this device is remembered, so guests can come back and change it.
  const savedRaw = useBrowserValue(() => localStorage.getItem(STORAGE_KEY), null);
  const saved = useMemo<Reply | null>(() => {
    try {
      return savedRaw ? (JSON.parse(savedRaw) as Reply) : null;
    } catch {
      return null;
    }
  }, [savedRaw]);
  const [draft, setDraft] = useState<Reply | null>(null);
  const reply: Reply = draft ??
    saved ?? { name: guest ?? "", email: "", attending: "", guests: 1, dietary: "", message: "" };
  const [view, setView] = useState<"auto" | "form" | "thanks">("auto");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [hint, setHint] = useState("");
  const showThanks = view === "thanks" || (view === "auto" && saved !== null);

  const set = <K extends keyof Reply>(k: K, v: Reply[K]) => setDraft({ ...reply, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.attending) {
      setHint(t.chooseOne);
      return;
    }
    setHint("");
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...reply, lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { id } = (await res.json()) as { id: string };
      const stored = { ...reply, id };
      setDraft(stored);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      setStatus("idle");
      setView("thanks");
    } catch {
      setStatus("error");
    }
  }

  const deadline = formatDate(lang, `${wedding.rsvp.deadline}T12:00:00Z`, { month: "long", day: "numeric", year: "numeric" });
  const attending = reply.attending === "yes";
  const { partner1, partner2 } = wedding.couple;
  const coupleNames = lang === "ar" ? `${partner1.ar} و${partner2.ar}` : `${partner1.en} & ${partner2.en}`;

  return (
    <Section id="rsvp">
      <Heading eyebrow={t.rsvpEyebrow} title={t.rsvpTitle} />
      <Reveal className="text-center">
        <p className="eyebrow mt-3" suppressHydrationWarning>
          {t.replyBy} {deadline}
        </p>
      </Reveal>

      <Reveal delay={0.1} className="frame relative mt-10 px-6 py-10 md:px-10">
        <AnimatePresence mode="wait" initial={false}>
          {showThanks ? (
            <motion.div
              key="thanks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="py-6 text-center"
            >
              <p className="font-display text-xl leading-relaxed text-ink">{attending ? t.thanksYes : t.thanksNo}</p>
              <button
                type="button"
                className="mt-8 text-[11px] uppercase tracking-[0.25em] text-accent underline underline-offset-4 rtl:text-sm"
                onClick={() => setView("form")}
              >
                {t.changeReply}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={submit}
              className="space-y-8"
            >
              <div>
                <label className={label} htmlFor="rsvp-name">{t.name}</label>
                <input id="rsvp-name" required maxLength={80} className={field} placeholder={t.namePlaceholder} value={reply.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
              </div>
              {wedding.rsvp.askEmail && (
                <div>
                  <label className={label} htmlFor="rsvp-email">{t.email}</label>
                  <input id="rsvp-email" type="email" maxLength={120} className={field} placeholder={t.emailPlaceholder} value={reply.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" dir="ltr" />
                </div>
              )}

              <fieldset>
                <legend className={label}>{t.attending}</legend>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
                  {(["yes", "no"] as const).map((v) => (
                    <label key={v} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                      <input type="radio" name="attending" value={v} checked={reply.attending === v} onChange={() => set("attending", v)} className="peer sr-only" />
                      <span className="grid size-4 place-items-center rounded-full border border-ink/60 peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                        <span className={`size-2 rounded-full bg-deep transition-transform ${reply.attending === v ? "scale-100" : "scale-0"}`} />
                      </span>
                      {v === "yes" ? t.accept : t.decline}
                    </label>
                  ))}
                </div>
                {hint && <p className="mt-2 text-xs text-[#a04a3c]">{hint}</p>}
              </fieldset>

              <AnimatePresence initial={false}>
                {attending && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="space-y-8 overflow-hidden"
                  >
                    <div>
                      <label className={label} htmlFor="rsvp-guests">{t.guests}</label>
                      <select id="rsvp-guests" className={`${field} cursor-pointer`} value={reply.guests} onChange={(e) => set("guests", Number(e.target.value))}>
                        {Array.from({ length: wedding.rsvp.maxGuests }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>{formatNumber(lang, n)}</option>
                        ))}
                      </select>
                    </div>
                    {wedding.rsvp.askDietary && (
                      <div>
                        <label className={label} htmlFor="rsvp-diet">{t.dietary}</label>
                        <input id="rsvp-diet" maxLength={200} className={field} placeholder={t.dietaryPlaceholder} value={reply.dietary} onChange={(e) => set("dietary", e.target.value)} />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative border border-line bg-accent/[0.05] px-4 pb-6 pt-7 text-center md:px-7">
                <Flower className="size-3.5" />
                <h3 className="mt-3 font-display text-[19px] leading-snug text-ink rtl:text-[22px]">
                  <label htmlFor="rsvp-msg">
                    {t.messageTitle}{" "}
                    <span className="whitespace-nowrap font-names text-accent rtl:font-display rtl:font-bold">
                      {coupleNames}
                    </span>
                  </label>
                </h3>
                <p id="rsvp-msg-note" className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-accent/30 bg-bg/70 px-3.5 py-1.5 text-[12px] leading-relaxed text-accent rtl:text-[14px]">
                  <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 fill-current" aria-hidden>
                    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.9 1.2 5.3 3 1.4-1.8 3.1-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21Z" />
                  </svg>
                  {t.messageNote}
                </p>
                <textarea
                  id="rsvp-msg"
                  rows={4}
                  maxLength={600}
                  aria-describedby="rsvp-msg-note"
                  className="mt-5 block w-full resize-y border border-line bg-bg/80 px-4 py-3 text-start text-[15px] leading-relaxed text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-0"
                  placeholder={t.messagePlaceholder}
                  value={reply.message}
                  onChange={(e) => set("message", e.target.value)}
                />
                <p className="mt-2 text-start text-[10px] uppercase tracking-[0.2em] text-muted rtl:text-xs">{t.optional}</p>
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="h-14 w-full rounded-full bg-deep text-[11px] font-medium uppercase tracking-[0.3em] text-on-deep shadow-[0_14px_28px_-14px_rgb(29_41_70/0.65)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_32px_-14px_rgb(29_41_70/0.7)] disabled:opacity-60 rtl:text-[15px]"
              >
                {status === "sending" ? t.sending : t.send}
              </button>
              {status === "error" && <p className="text-center text-xs text-[#a04a3c]">{t.error}</p>}
            </motion.form>
          )}
        </AnimatePresence>
        <CornerFlowers />
      </Reveal>
    </Section>
  );
}
