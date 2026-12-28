import type { DailyForecast } from "./types";

export type DailyRangeScale = {
  low: number;
  span: number;
};

export function dailyRangeScale(days: DailyForecast[]): DailyRangeScale {
  const low = Math.min(...days.map((day) => day.min));
  const high = Math.max(...days.map((day) => day.max));
  return { low, span: Math.max(high - low, 1) };
}

export function dailyRangeBar(day: DailyForecast, scale: DailyRangeScale) {
  return {
    insetInlineStart: `${((day.min - scale.low) / scale.span) * 100}%`,
    width: `${((day.max - day.min) / scale.span) * 100}%`,
  };
}
