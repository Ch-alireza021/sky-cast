"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { resolveSharedPlace } from "./client";
import {
  coordsClose,
  placeFromSearch,
  placeQuery,
  queryMatchesPlace,
} from "./place-url";
import { defaultPlace, placeKey } from "./places";
import { updatePreferences, type Preferences } from "./preferences";
import type { Place } from "./types";

function readyMatch(selected: Place | null, shared: Place, locale: Locale) {
  return (
    !!selected &&
    selected.name !== "" &&
    selected.locale === locale &&
    selected.id === shared.id &&
    coordsClose(selected, shared)
  );
}

export function useSharedPlace(preferences: Preferences | null, locale: Locale) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const seenQuery = useRef<string | null>(null);
  const seenKey = useRef<string | null>(null);
  const request = useRef(0);
  const published = useRef<string | null>(null);
  const applying = useRef<string | null>(null);

  useEffect(() => {
    if (!preferences) return;

    const selected = preferences.selected;
    const key = selected ? `${placeKey(selected)}:${selected.locale}:${selected.name}` : "";
    const shared = placeFromSearch(query, locale);
    const desired = selected ?? defaultPlace(locale);
    const first = seenQuery.current === null;
    const queryChanged = !first && seenQuery.current !== query;
    const selectionChanged = !first && seenKey.current !== key;

    const publish = (place: Place) => {
      const live = window.location.search.slice(1);
      const liveShared = placeFromSearch(live, locale);
      if (
        liveShared &&
        !queryMatchesPlace(live, place) &&
        !selectionChanged
      ) {
        return;
      }

      const next = placeQuery(place);
      const serialized = new URLSearchParams(next).toString();
      seenKey.current = `${placeKey(place)}:${place.locale}:${place.name}`;
      if (queryMatchesPlace(query, place)) {
        seenQuery.current = query;
        published.current = serialized;
        return;
      }
      if (published.current === serialized) return;
      published.current = serialized;
      seenQuery.current = serialized;
      router.replace({ pathname, query: next }, { scroll: false });
    };

    const applyShared = (place: Place) => {
      const token = ++request.current;
      const seed =
        selected && coordsClose(selected, place)
          ? {
              ...selected,
              id: place.id ?? selected.id,
              latitude: place.latitude,
              longitude: place.longitude,
            }
          : place;

      resolveSharedPlace(seed, locale)
        .then((resolved) => {
          if (request.current !== token) return;
          applying.current = null;
          seenQuery.current = query;
          seenKey.current = `${placeKey(resolved)}:${resolved.locale}:${resolved.name}`;
          updatePreferences((current) => {
            const currentSelected = current.selected;
            if (
              currentSelected &&
              currentSelected.name === resolved.name &&
              currentSelected.locale === resolved.locale &&
              currentSelected.id === resolved.id &&
              coordsClose(currentSelected, resolved)
            ) {
              return current;
            }
            return { ...current, selected: resolved };
          });
        })
        .catch(() => {
          if (request.current !== token) return;
          applying.current = null;
          seenQuery.current = query;
        });
    };

    const urlWins =
      !!shared &&
      !readyMatch(selected, shared, locale) &&
      (first || (queryChanged && !selectionChanged));

    if (urlWins && shared) {
      seenQuery.current = query;
      seenKey.current = key;
      if (applying.current !== query) {
        applying.current = query;
        applyShared(shared);
      }
      return;
    }

    if (applying.current && !selectionChanged) return;

    applying.current = null;
    if (selectionChanged) request.current += 1;
    publish(desired);
  }, [locale, pathname, preferences, query, router]);
}
