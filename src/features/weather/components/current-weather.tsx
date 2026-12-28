"use client";

import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { dailyAdvice } from "../model/advice";
import { adviceIcons } from "./advice-icons";
import { ConditionIcon } from "./condition-icon";
import { getCondition } from "../model/conditions";
import type { WeatherFormat } from "../hooks/format";
import { skyTheme } from "../model/sky-theme";
import type { WeatherReport } from "../model/types";
import { PlaceClock } from "./place-clock";

export function CurrentWeather({
  name,
  subtitle,
  report,
  format,
  actions,
}: {
  name: string;
  subtitle: string;
  report: WeatherReport;
  format: WeatherFormat;
  actions?: ReactNode;
}) {
  const t = useTranslations("weather");
  const tc = useTranslations("conditions");
  const ta = useTranslations("advice");
  const { current, daily } = report;
  const condition = getCondition(current.code, current.isDay);
  const theme = skyTheme(condition.sky, current.isDay);
  const today = daily[0];
  const advice = dailyAdvice(report);
  const AdviceIcon = adviceIcons[advice];

  return (
    <section
      className={`relative isolate overflow-hidden rounded-3xl bg-linear-to-br p-6 shadow-card sm:p-8 ${theme.card}`}
    >
      <div
        className={`absolute -end-16 -top-20 -z-10 size-72 rounded-full blur-2xl ${theme.glow}`}
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
            <MapPin className="size-5 shrink-0" aria-hidden="true" />
            <span className="break-words">{name}</span>
          </h1>
          {subtitle && <p className={`mt-1 text-sm ${theme.muted}`}>{subtitle}</p>}
          <p className={`mt-1 text-sm ${theme.muted}`}>
            {format.fullDate(current.time)} · {t("updated", { time: format.time(current.time) })}
          </p>
          <PlaceClock timezone={report.timezone} format={format} />
        </div>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-7xl leading-none font-light tracking-tight sm:text-8xl">
            {format.temp(current.temperature)}
          </p>
          <p className="mt-4 text-xl font-semibold">{tc(condition.key)}</p>
          <p className={`mt-3 flex items-center gap-2 text-sm ${theme.soft}`}>
            <AdviceIcon className="size-4 shrink-0" aria-hidden="true" />
            {ta(advice)}
          </p>
          <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm ${theme.soft}`}>
            <span>{t("feelsLike", { temp: format.temp(current.feelsLike) })}</span>
            {today && (
              <>
                <span>{t("high", { temp: format.temp(today.max) })}</span>
                <span>{t("low", { temp: format.temp(today.min) })}</span>
              </>
            )}
          </div>
        </div>
        <ConditionIcon
          code={current.code}
          isDay={current.isDay}
          className={`size-24 sm:size-36 ${theme.icon}`}
          monochrome
          decorative
        />
      </div>
    </section>
  );
}
