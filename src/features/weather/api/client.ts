import type { Locale } from "@/i18n/routing";
import type { Place, WeatherReport } from "../model/types";

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return (await response.json()) as T;
}

export function fetchWeather(
  place: Pick<Place, "latitude" | "longitude">,
  signal?: AbortSignal,
) {
  return request<WeatherReport>(
    `/api/weather?lat=${place.latitude}&lon=${place.longitude}`,
    signal,
  );
}

export async function fetchPlaces(query: string, locale: Locale, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query, locale });
  const { results } = await request<{ results: Place[] }>(`/api/search?${params}`, signal);
  return results;
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
  locale: Locale,
  signal?: AbortSignal,
): Promise<Place> {
  const base: Place = { id: null, latitude, longitude, name: "", locale };
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: locale,
    });
    const data = await request<{
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
    }>(`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`, signal);
    return {
      ...base,
      name: data.city || data.locality || "",
      region: data.principalSubdivision || undefined,
      country: data.countryName || undefined,
    };
  } catch (error) {
    if (signal?.aborted) throw error;
    return base;
  }
}

async function placeById(id: number, locale: Locale, signal?: AbortSignal) {
  const { place } = await request<{ place: Place }>(
    `/api/search?id=${id}&locale=${locale}`,
    signal,
  );
  return place;
}

export async function localizePlace(place: Place, locale: Locale, signal?: AbortSignal) {
  if (place.locale === locale) return place;
  if (place.id === null) {
    return reverseGeocode(place.latitude, place.longitude, locale, signal);
  }
  return placeById(place.id, locale, signal);
}

/** Fills in a shared place's name. Keeps the link's coordinates. */
export async function resolveSharedPlace(place: Place, locale: Locale, signal?: AbortSignal) {
  if (place.name && place.locale === locale) return place;

  try {
    if (place.id != null) {
      const localized = await placeById(place.id, locale, signal);
      return { ...localized, latitude: place.latitude, longitude: place.longitude };
    }
    if (!place.name) return reverseGeocode(place.latitude, place.longitude, locale, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
  }

  return { ...place, locale };
}
