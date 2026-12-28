"use client";

import { useSyncExternalStore } from "react";
import type { Place, TemperatureUnit } from "../model/types";

export type Preferences = {
  selected: Place | null;
  saved: Place[];
  unit: TemperatureUnit;
};

const STORAGE_KEY = "skycast:preferences";
const defaults: Preferences = { selected: null, saved: [], unit: "celsius" };
const listeners = new Set<() => void>();
let cache: Preferences | null = null;

function isPlace(value: unknown): value is Place {
  const place = value as Place | null;
  return (
    !!place &&
    typeof place.name === "string" &&
    Number.isFinite(place.latitude) &&
    Number.isFinite(place.longitude) &&
    (place.id === null || Number.isInteger(place.id)) &&
    (place.locale === "fa" || place.locale === "en")
  );
}

function read(): Preferences {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    cache = {
      selected: isPlace(raw.selected) ? raw.selected : null,
      saved: Array.isArray(raw.saved) ? raw.saved.filter(isPlace) : [],
      unit: raw.unit === "fahrenheit" ? "fahrenheit" : "celsius",
    };
  } catch {
    cache = defaults;
  }
  return cache;
}

export function updatePreferences(update: (current: Preferences) => Preferences) {
  cache = update(read());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage may be unavailable; keep the in-memory value for this session.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns null during server rendering and hydration. */
export function usePreferences() {
  return useSyncExternalStore<Preferences | null>(subscribe, read, () => null);
}
