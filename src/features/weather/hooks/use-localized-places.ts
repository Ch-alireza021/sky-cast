"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/i18n/routing";
import { localizePlace } from "../api/client";
import { placeKey } from "../model/places";
import { updatePreferences, type Preferences } from "./preferences";

/** Refreshes stored place names when the interface language changes. */
export function useLocalizedPlaces(preferences: Preferences | null, locale: Locale) {
  const requested = useRef(new Set<string>());

  useEffect(() => {
    if (!preferences) return;
    const places = [preferences.selected, ...preferences.saved];
    for (const place of places) {
      if (!place || place.locale === locale) continue;
      const key = placeKey(place);
      const requestKey = `${key}:${locale}`;
      if (requested.current.has(requestKey)) continue;
      requested.current.add(requestKey);

      localizePlace(place, locale)
        .then((localized) => {
          const swap = (item: typeof place) => (placeKey(item) === key ? localized : item);
          updatePreferences((current) => ({
            ...current,
            selected: current.selected && swap(current.selected),
            saved: current.saved.map(swap),
          }));
        })
        .catch(() => {
          // Keep the previously stored name if localization fails.
        });
    }
  }, [preferences, locale]);
}
