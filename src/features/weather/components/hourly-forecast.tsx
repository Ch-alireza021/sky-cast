"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConditionIcon } from "./condition-icon";
import type { WeatherFormat } from "../hooks/format";
import { buildHourlyChart, hourlyTemperatureRange } from "../model/hourly-chart";
import { Section } from "./section";
import type { WeatherReport } from "../model/types";

function TemperatureChart({
  hours,
  nowTemperature,
  label,
}: {
  hours: WeatherReport["hourly"];
  nowTemperature: number;
  label: string;
}) {
  const chart = buildHourlyChart(hours, nowTemperature);
  if (!chart) return null;

  return (
    <svg
      viewBox={chart.viewBox}
      preserveAspectRatio="none"
      className="mb-4 h-16 w-full text-accent"
      role="img"
      aria-label={label}
    >
      {chart.rainMarks.map((mark) => (
        <rect
          key={mark.time}
          x={mark.x}
          y={86}
          width={1}
          height={6}
          className="fill-sky-400/55"
        />
      ))}
      <polyline
        points={chart.points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={chart.nowX}
        x2={chart.nowX}
        y1={chart.nowY - 7}
        y2={chart.nowY + 7}
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function HourlyForecast({
  report,
  format,
}: {
  report: WeatherReport;
  format: WeatherFormat;
}) {
  const t = useTranslations("weather");
  const [rain, setRain] = useState(false);
  const { current } = report;
  const { low, high } = hourlyTemperatureRange(report.hourly, current.temperature);

  return (
    <Section title={t("hourly")} icon={Clock}>
      <button type="button" aria-pressed={rain} className="mb-2 rounded-lg bg-surface-muted px-3 py-1 text-sm" onClick={() => setRain(!rain)}>
        {t("precipitation")} (%)
      </button>
      {rain ? <div className="mb-4 flex h-16 items-end gap-1" role="img" aria-label={t("precipitation")}>
        {report.hourly.map(h => <div key={h.time} className="flex-1 rounded-t bg-sky-500" style={{ height: `${h.precipitationChance ?? 0}%` }} title={format.time(h.time)} />)}
      </div> : <TemperatureChart
        hours={report.hourly}
        nowTemperature={current.temperature}
        label={t("chart", { low: format.temp(low), high: format.temp(high) })}
      />}
      <ol
        className="scroll-row flex gap-2 overflow-x-auto pb-2"
        tabIndex={0}
        aria-label={t("hourly")}
      >
        {report.hourly.map((hour, index) => {
          const now = index === 0;
          const chance = hour.precipitationChance ?? 0;
          return (
            <li
              key={hour.time}
              className={`flex w-20 shrink-0 flex-col items-center gap-2 rounded-2xl py-3 ${
                now ? "bg-accent-soft" : "bg-surface-muted"
              }`}
            >
              <span className="text-xs font-medium text-muted">
                {now ? t("now") : format.time(hour.time)}
              </span>
              <ConditionIcon
                code={now ? current.code : hour.code}
                isDay={now ? current.isDay : hour.isDay}
                className="size-7"
              />
              <span className="text-base font-semibold">
                {format.temp(now ? current.temperature : hour.temperature)}
              </span>
              <span
                className="h-4 text-xs text-sky-700 dark:text-sky-300"
                title={t("rainChance", { value: format.percent(chance) })}
              >
                {chance >= 10 ? format.percent(chance) : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
