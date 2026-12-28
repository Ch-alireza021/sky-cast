import type { Place } from "./types";

export function placeLabel(place: Place, currentLocationLabel: string) {
  if (place.name) return place.name;
  if (place.id == null) return currentLocationLabel;
  return `${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}`;
}
