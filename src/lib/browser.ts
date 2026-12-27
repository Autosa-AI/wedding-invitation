"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * Reads a browser-only value without a hydration mismatch:
 * returns `fallback` on the server and during hydration, then the real value.
 * `read` must return a primitive (or the same object each time).
 */
export function useBrowserValue<T>(read: () => T, fallback: T): T {
  return useSyncExternalStore(noSubscribe, read, () => fallback);
}

/*
 * One shared one-second ticker. getSnapshot must return the same value every
 * time React calls it until the store changes, so the time is cached here and
 * only moves forward inside the interval, never inside getSnapshot itself.
 */
let nowSec = 0;
let timer: number | undefined;
const listeners = new Set<() => void>();

function subscribeClock(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) {
    timer = window.setInterval(() => {
      nowSec = Math.floor(Date.now() / 1000);
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

function getClock() {
  if (nowSec === 0) nowSec = Math.floor(Date.now() / 1000);
  return nowSec;
}

const getServerClock = () => null;

/** The current time in whole seconds, updated every second (null on the server). */
export function useSecondClock(): number | null {
  return useSyncExternalStore(subscribeClock, getClock, getServerClock);
}

/**
 * Marks each page section that is out of view with `data-offscreen`, and
 * globals.css pauses the endless animations inside it. The margin starts them
 * again just before a section scrolls in, so visitors never see one waiting.
 */
export function usePauseOffscreen(selector: string) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)),
      { rootMargin: "120px 0px" },
    );
    document.querySelectorAll(selector).forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [selector]);
}

/**
 * Prepares a short sound ahead of time and returns a function that plays it. Call
 * it inside a tap: browsers only allow sound after one. Starting the audio system
 * can freeze a phone for a moment, so that happens while the page is waiting and
 * the tap only resumes it. If the file is still loading at the tap, it joins in at
 * the right moment instead of playing late. Sound is a bonus, so failures are silent.
 */
export function useOpeningSound(src: string) {
  const sound = useRef<{ ctx: AudioContext; buffer: Promise<AudioBuffer | null> } | null>(null);

  useEffect(() => {
    if (!src || !("AudioContext" in window)) return;
    let ctx: AudioContext;
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    const buffer = fetch(src)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => null);
    sound.current = { ctx, buffer };
    return () => {
      sound.current = null;
      // The envelope leaves the page before the sound has faded, so let it finish.
      window.setTimeout(() => void ctx.close().catch(() => {}), 6000);
    };
  }, [src]);

  return useCallback(() => {
    if (!sound.current) return;
    const { ctx, buffer } = sound.current;
    const tapped = performance.now();
    Promise.all([buffer, ctx.resume()])
      .then(([data]) => {
        const late = (performance.now() - tapped) / 1000;
        if (!data || late > 2) return;
        const node = ctx.createBufferSource();
        node.buffer = data;
        node.connect(ctx.destination);
        node.start(0, late > 0.08 ? late : 0);
      })
      .catch(() => {});
  }, []);
}
