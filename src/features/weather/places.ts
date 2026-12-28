import type { Locale } from "@/i18n/routing";
import type { Place } from "./types";

export function defaultPlace(locale: Locale): Place {
  const fa = locale === "fa";
  return {
    id: 112931,
    latitude: 35.69439,
    longitude: 51.42151,
    name: fa ? "تهران" : "Tehran",
    region: fa ? "استان تهران" : "Tehran",
    country: fa ? "ایران" : "Iran",
    locale,
  };
}

export function placeKey(place: Place) {
  return place.id !== null
    ? `id:${place.id}`
    : `geo:${place.latitude.toFixed(2)},${place.longitude.toFixed(2)}`;
}

export function placeSubtitle(place: Place, locale: Locale) {
  const parts = [place.region, place.country].filter(
    (part): part is string => Boolean(part) && part !== place.name,
  );
  return [...new Set(parts)].join(locale === "fa" ? "، " : ", ");
}
