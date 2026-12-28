"use client";

import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConditionIcon } from "./condition-icon";
import type { WeatherFormat } from "./format";
import { Section } from "./section";
import type { HourlyForecast as Hour, WeatherReport } from "./types";

function TemperatureChart({
  hours,
  nowTemperature,
  label,
}: {
  hours: Hour[];
  nowTemperature: number;
  label: string;
}) {
  if (hours.length < 2) return null;

  const temps = hours.map((hour, index) =>
    index === 0 ? nowTemperature : hour.temperature,
  );
  const low = Math.min(...temps);
  const high = Math.max(...temps);
  const span = Math.max(high - low, 1);
  const top = 10;
  const bottom = 72;
  const x = (index: number) => index + 0.5;
  const y = (temp: number) => top + (1 - (temp - low) / span) * (bottom - top);
  const points = temps.map((temp, index) => `${x(index)},${y(temp)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${hours.length} 100`}
      preserveAspectRatio="none"
      className="mb-4 h-16 w-full text-accent"
      role="img"
      aria-label={label}
    >
      {hours.map((hour, index) => {
        const chance = hour.precipitationChance ?? 0;
        if (chance < 30) return null;
        return (
          <rect
            key={hour.time}
            x={index}
            y={86}
            width={1}
            height={6}
            className="fill-sky-400/55"
          />
        );
      })}
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={x(0)}
        x2={x(0)}
        y1={y(temps[0]) - 7}
        y2={y(temps[0]) + 7}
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
  const { current } = report;
  const temps = report.hourly.map((hour, index) =>
    index === 0 ? current.temperature : hour.temperature,
  );
  const low = temps.length ? Math.min(...temps) : current.temperature;
  const high = temps.length ? Math.max(...temps) : current.temperature;

  return (
    <Section title={t("hourly")} icon={Clock}>
      <TemperatureChart
        hours={report.hourly}
        nowTemperature={current.temperature}
        label={t("chart", { low: format.temp(low), high: format.temp(high) })}
      />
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
