"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let snapshot = 0;
let timer: number | null = null;

function emit() {
  snapshot = Math.floor(Date.now() / 1000);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === null) {
    snapshot = Math.floor(Date.now() / 1000);
    timer = window.setInterval(emit, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}

function getSnapshot() {
  if (snapshot === 0) snapshot = Math.floor(Date.now() / 1000);
  return snapshot;
}

function getServerSnapshot() {
  return 0;
}

/** Unix seconds, ticking every second. Returns 0 during SSR and hydration. */
export function useNow() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useDeviceTimeZone() {
  return useSyncExternalStore(
    () => () => {},
    deviceTimeZone,
    () => null,
  );
}

function deviceTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
