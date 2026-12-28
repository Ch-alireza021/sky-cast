"use client";

import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConditionIcon } from "./condition-icon";
import type { WeatherFormat } from "./format";
import { Section } from "./section";
import type { WeatherReport } from "./types";

export function HourlyForecast({
  report,
  format,
}: {
  report: WeatherReport;
  format: WeatherFormat;
}) {
  const t = useTranslations("weather");
  const { current } = report;

  return (
    <Section title={t("hourly")} icon={Clock}>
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
