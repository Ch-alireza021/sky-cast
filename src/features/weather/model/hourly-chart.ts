import type { HourlyForecast } from "./types";

const chartTop = 10;
const chartBottom = 72;
const rainMarkThreshold = 30;

export type ChartMark = {
  time: number;
  x: number;
};

export type HourlyChartModel = {
  low: number;
  high: number;
  viewBox: string;
  points: string;
  nowX: number;
  nowY: number;
  rainMarks: ChartMark[];
};

function temperatures(hours: HourlyForecast[], nowTemperature: number) {
  return hours.map((hour, index) => (index === 0 ? nowTemperature : hour.temperature));
}

export function hourlyTemperatureRange(hours: HourlyForecast[], nowTemperature: number) {
  const temps = temperatures(hours, nowTemperature);
  if (temps.length === 0) return { low: nowTemperature, high: nowTemperature };
  return { low: Math.min(...temps), high: Math.max(...temps) };
}

export function buildHourlyChart(
  hours: HourlyForecast[],
  nowTemperature: number,
): HourlyChartModel | null {
  if (hours.length < 2) return null;

  const temps = temperatures(hours, nowTemperature);
  const { low, high } = hourlyTemperatureRange(hours, nowTemperature);
  const span = Math.max(high - low, 1);
  const x = (index: number) => index + 0.5;
  const y = (temp: number) =>
    chartTop + (1 - (temp - low) / span) * (chartBottom - chartTop);

  return {
    low,
    high,
    viewBox: `0 0 ${hours.length} 100`,
    points: temps.map((temp, index) => `${x(index)},${y(temp)}`).join(" "),
    nowX: x(0),
    nowY: y(temps[0]),
    rainMarks: hours.flatMap((hour, index) =>
      (hour.precipitationChance ?? 0) >= rainMarkThreshold
        ? [{ time: hour.time, x: index }]
        : [],
    ),
  };
}
