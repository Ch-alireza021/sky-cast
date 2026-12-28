import type { WeatherReport } from "./types";

export type AdviceKey = "umbrella" | "snow" | "sunscreen" | "coat" | "wind" | "pleasant";

type AdviceRule = {
  key: AdviceKey;
  matches: (report: WeatherReport) => boolean;
};

const stormCodes = new Set([95, 96, 99]);
const snowCodes = new Set([71, 73, 75, 77, 85, 86]);

function hasCode(report: WeatherReport, codes: Set<number>) {
  const today = report.daily[0];
  return codes.has(report.current.code) || (today != null && codes.has(today.code));
}

/** First matching rule wins, so the order is the priority. */
const adviceRules: AdviceRule[] = [
  {
    key: "umbrella",
    matches: (report) =>
      hasCode(report, stormCodes) || (report.daily[0]?.precipitationChance ?? 0) >= 40,
  },
  {
    key: "snow",
    matches: (report) => hasCode(report, snowCodes),
  },
  {
    key: "sunscreen",
    matches: (report) => {
      const uv = report.daily[0]?.uvIndexMax ?? report.current.uvIndex;
      return uv != null && uv > 6;
    },
  },
  {
    key: "coat",
    matches: (report) => report.current.feelsLike < 8,
  },
  {
    key: "wind",
    matches: (report) => report.current.windSpeed > 40,
  },
];

export function dailyAdvice(report: WeatherReport): AdviceKey {
  return adviceRules.find((rule) => rule.matches(report))?.key ?? "pleasant";
}
