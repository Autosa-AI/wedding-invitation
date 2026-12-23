"use client";

import { useState } from "react";
import { wedding } from "@/config/wedding";
import { useBrowserValue } from "@/lib/browser";

/** Builds a personal invitation link for one guest, ready to paste into WhatsApp. */
export function LinkMaker() {
  const origin = useBrowserValue(() => window.location.origin, "");
  const [name, setName] = useState("");
  const [lang, setLang] = useState<string>(wedding.defaultLang);
  const [copied, setCopied] = useState(false);

  const params = new URLSearchParams();
  if (name.trim()) params.set("to", name.trim());
  if (lang !== wedding.defaultLang) params.set("lang", lang);
  const link = `${origin}/${params.size ? `?${params}` : ""}`;

  return (
    <section className="frame mt-12 p-6">
      <h2 className="font-display text-xl">Personal guest link</h2>
      <p className="mt-1 text-sm text-muted">The envelope greets the guest by name, and their name is filled in on the RSVP form.</p>
      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <input
          className="flex-1 border-b border-line bg-transparent py-2 focus:border-accent focus:outline-none"
          placeholder="Guest name, e.g. أحمد ومريم"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setCopied(false);
          }}
        />
        <select className="border-b border-line bg-transparent py-2" value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="ar">العربية</option>
          <option value="en">English</option>
        </select>
        <button
          type="button"
          className="bg-deep px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] text-on-deep"
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p className="mt-3 break-all font-mono text-xs text-muted">{link}</p>
    </section>
  );
}
