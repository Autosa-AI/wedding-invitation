"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { LANGS, ui, type Lang, type UI } from "@/config/i18n";

export function LanguagePicker({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed end-3 top-3 z-50" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={ui[lang].language}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full border border-line/80 bg-bg/80 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-ink shadow-sm backdrop-blur"
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
        </svg>
        {lang}
        <svg viewBox="0 0 24 24" className={`size-3 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute end-0 mt-2 min-w-32 overflow-hidden rounded-lg border border-line bg-bg shadow-lg"
          >
            {LANGS.map((l) => (
              <li key={l}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(l);
                    setOpen(false);
                  }}
                  className={`block w-full px-4 py-2.5 text-start text-sm ${l === lang ? "bg-band text-ink" : "text-muted hover:bg-band/60"}`}
                >
                  {ui[l].langName}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MusicButton({ playing, onToggle, t }: { playing: boolean; onToggle: () => void; t: UI }) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      onClick={onToggle}
      aria-label={playing ? t.musicOn : t.musicOff}
      aria-pressed={playing}
      className="fixed bottom-4 end-4 z-50 grid size-11 place-items-center rounded-full bg-deep/85 text-on-deep shadow-lg backdrop-blur"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
        <path d="M4 9.5h3l4.5-4v13L7 14.5H4z" fill="currentColor" fillOpacity="0.15" />
        {playing ? (
          <>
            <path d="M15 9.5a3.5 3.5 0 0 1 0 5" />
            <path d="M17.5 7a7 7 0 0 1 0 10" />
          </>
        ) : (
          <path d="m15.5 9.5 5 5m0-5-5 5" />
        )}
      </svg>
    </motion.button>
  );
}
