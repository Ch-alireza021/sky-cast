import type { Locale } from "@/i18n/routing";
import type { Place, WeatherReport } from "./types";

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

export async function localizePlace(place: Place, locale: Locale, signal?: AbortSignal) {
  if (place.locale === locale) return place;
  if (place.id === null) {
    return reverseGeocode(place.latitude, place.longitude, locale, signal);
  }
  const { place: localized } = await request<{ place: Place }>(
    `/api/search?id=${place.id}&locale=${locale}`,
    signal,
  );
  return localized;
}
