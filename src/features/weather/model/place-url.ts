import type { Locale } from "@/i18n/routing";
import type { Place } from "./types";

export function placeQuery(place: Place) {
  const query: Record<string, string> = {
    lat: place.latitude.toFixed(4),
    lon: place.longitude.toFixed(4),
  };
  if (place.id != null) query.id = String(place.id);
  return query;
}

export function coordsClose(
  a: Pick<Place, "latitude" | "longitude">,
  b: Pick<Place, "latitude" | "longitude">,
) {
  return (
    Math.abs(a.latitude - b.latitude) < 0.0002 &&
    Math.abs(a.longitude - b.longitude) < 0.0002
  );
}

export function placeFromSearch(query: string, locale: Locale): Place | null {
  const params = new URLSearchParams(query);
  const latText = params.get("lat");
  const lonText = params.get("lon");
  if (latText == null || lonText == null || latText === "" || lonText === "") return null;
  const latitude = Number(latText);
  const longitude = Number(lonText);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;

  const idText = params.get("id");
  const id = idText != null && /^\d{1,12}$/.test(idText) ? Number(idText) : null;

  return {
    id,
    latitude,
    longitude,
    name: "",
    locale,
  };
}

export function queryMatchesPlace(query: string, place: Place) {
  const shared = placeFromSearch(query, place.locale);
  if (!shared) return false;
  return coordsClose(shared, place) && shared.id === place.id;
}
