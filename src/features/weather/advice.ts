import type { WeatherReport } from "./types";

export type AdviceKey = "umbrella" | "snow" | "sunscreen" | "coat" | "wind" | "pleasant";

const stormCodes = new Set([95, 96, 99]);
const snowCodes = new Set([71, 73, 75, 77, 85, 86]);

export function dailyAdvice(report: WeatherReport): AdviceKey {
  const { current, daily } = report;
  const today = daily[0];
  const storm =
    stormCodes.has(current.code) || (today != null && stormCodes.has(today.code));
  const rainLikely = (today?.precipitationChance ?? 0) >= 40;

  if (storm || rainLikely) return "umbrella";
  if (snowCodes.has(current.code) || (today != null && snowCodes.has(today.code))) {
    return "snow";
  }

  const uv = today?.uvIndexMax ?? current.uvIndex;
  if (uv != null && uv > 6) return "sunscreen";
  if (current.feelsLike < 8) return "coat";
  if (current.windSpeed > 40) return "wind";
  return "pleasant";
}
