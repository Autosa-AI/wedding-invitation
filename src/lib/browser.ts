"use client";

import { useSyncExternalStore } from "react";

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
