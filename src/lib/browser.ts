"use client";

import { useEffect, useSyncExternalStore } from "react";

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
    nowSec = Math.floor(Date.now() / 1000);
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

/** The current time in whole seconds (null on the server), updated every second while `active`. */
export function useSecondClock(active = true): number | null {
  return useSyncExternalStore(active ? subscribeClock : noSubscribe, getClock, getServerClock);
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
