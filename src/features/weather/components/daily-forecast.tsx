"use client";

import { CalendarDays } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConditionIcon } from "./condition-icon";
import { DailyRangeHelp } from "./daily-range-help";
import { dailyRangeBar, dailyRangeScale } from "../model/daily-range";
import type { WeatherFormat } from "../hooks/format";
import { Section } from "./section";
import type { DailyForecast as Day } from "../model/types";

export function DailyForecast({
  days,
  format,
}: {
  days: Day[];
  format: WeatherFormat;
}) {
  const t = useTranslations("weather");
  const scale = dailyRangeScale(days);

  return (
    <Section title={t("daily")} icon={CalendarDays} action={<DailyRangeHelp />}>
      <ol className="divide-y divide-line">
        {days.map((day, index) => {
          const chance = day.precipitationChance ?? 0;
          return (
            <li
              key={day.time}
              className="grid grid-cols-[minmax(0,1fr)_2rem_2.75rem_minmax(0,1.6fr)] items-center gap-2 py-3 sm:gap-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {index === 0 ? t("today") : format.weekday(day.time)}
                </p>
                <p className="truncate text-xs text-muted">
                  {format.dayMonth(day.time)}
                </p>
              </div>
              <ConditionIcon code={day.code} className="size-7" />
              <span
                className="text-xs text-sky-700 dark:text-sky-300"
                title={t("rainChance", { value: format.percent(chance) })}
              >
                {chance >= 10 ? format.percent(chance) : ""}
              </span>
              <div
                className="flex items-center gap-2 text-sm"
                aria-label={t("dailyRange", {
                  min: format.temp(day.min),
                  max: format.temp(day.max),
                })}
              >
                <span className="w-9 text-end text-muted">{format.temp(day.min)}</span>
                <div
                  className="relative h-1.5 flex-1 rounded-full bg-surface-muted"
                  aria-hidden="true"
                >
                  <div
                    className="absolute inset-y-0 min-w-1.5 rounded-full bg-linear-to-r from-sky-400 to-amber-400 rtl:bg-linear-to-l"
                    style={dailyRangeBar(day, scale)}
                  />
                </div>
                <span className="w-9 font-semibold">{format.temp(day.max)}</span>
              </div>
              <details className="col-span-full text-xs text-muted">
                <summary className="cursor-pointer">{t("details")}</summary>
                <p className="mt-2">{t("sunrise")} {format.time(day.sunrise)} · {t("sunset")} {format.time(day.sunset)}
                  {day.uvIndexMax != null && <> · {t("uv")} {format.number(day.uvIndexMax)}</>}
                </p>
              </details>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
