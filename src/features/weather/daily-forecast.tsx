"use client";

import { CalendarDays } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConditionIcon } from "./condition-icon";
import type { WeatherFormat } from "./format";
import { Section } from "./section";
import type { DailyForecast as Day } from "./types";

export function DailyForecast({
  days,
  format,
}: {
  days: Day[];
  format: WeatherFormat;
}) {
  const t = useTranslations("weather");
  const low = Math.min(...days.map((day) => day.min));
  const high = Math.max(...days.map((day) => day.max));
  const span = Math.max(high - low, 1);

  return (
    <Section title={t("daily")} icon={CalendarDays}>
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
              <div className="flex items-center gap-2 text-sm">
                <span className="w-9 text-end text-muted">{format.temp(day.min)}</span>
                <div
                  className="relative h-1.5 flex-1 rounded-full bg-surface-muted"
                  aria-hidden="true"
                >
                  <div
                    className="absolute inset-y-0 min-w-1.5 rounded-full bg-linear-to-r from-sky-400 to-amber-400 rtl:bg-linear-to-l"
                    style={{
                      insetInlineStart: `${((day.min - low) / span) * 100}%`,
                      width: `${((day.max - day.min) / span) * 100}%`,
                    }}
                  />
                </div>
                <span className="w-9 font-semibold">{format.temp(day.max)}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
