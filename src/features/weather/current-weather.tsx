"use client";

import {
  MapPin,
  Shirt,
  Smile,
  Snowflake,
  Sun,
  Umbrella,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { dailyAdvice, type AdviceKey } from "./advice";
import { ConditionIcon } from "./condition-icon";
import { getCondition, type Sky } from "./conditions";
import type { WeatherFormat } from "./format";
import type { WeatherReport } from "./types";

const adviceIcons: Record<AdviceKey, LucideIcon> = {
  umbrella: Umbrella,
  snow: Snowflake,
  sunscreen: Sun,
  coat: Shirt,
  wind: Wind,
  pleasant: Smile,
};

const daySkies: Record<Sky, string> = {
  clear: "from-sky-700 via-blue-700 to-indigo-800",
  cloudy: "from-slate-600 via-slate-700 to-slate-800",
  rain: "from-blue-800 via-slate-700 to-slate-900",
  snow: "from-cyan-800 via-sky-800 to-slate-800",
  storm: "from-indigo-900 via-slate-800 to-slate-950",
};

const nightSkies: Record<Sky, string> = {
  clear: "from-indigo-950 via-blue-950 to-slate-950",
  cloudy: "from-slate-800 via-slate-900 to-slate-950",
  rain: "from-blue-950 via-slate-900 to-slate-950",
  snow: "from-slate-700 via-slate-800 to-slate-950",
  storm: "from-violet-950 via-slate-900 to-slate-950",
};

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
  const sky = (current.isDay ? daySkies : nightSkies)[condition.sky];
  const today = daily[0];
  const advice = dailyAdvice(report);
  const AdviceIcon = adviceIcons[advice];

  return (
    <section
      className={`relative isolate overflow-hidden rounded-3xl bg-linear-to-br p-6 text-white shadow-card sm:p-8 ${sky}`}
    >
      <div
        className="absolute -end-16 -top-20 -z-10 size-72 rounded-full bg-white/10 blur-2xl"
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
            <MapPin className="size-5 shrink-0" aria-hidden="true" />
            <span className="break-words">{name}</span>
          </h1>
          {subtitle && <p className="mt-1 text-sm text-white/85">{subtitle}</p>}
          <p className="mt-1 text-sm text-white/85">
            {format.fullDate(current.time)} · {t("updated", { time: format.time(current.time) })}
          </p>
        </div>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-7xl leading-none font-light tracking-tight sm:text-8xl">
            {format.temp(current.temperature)}
          </p>
          <p className="mt-4 text-xl font-semibold">{tc(condition.key)}</p>
          <p className="mt-3 flex items-center gap-2 text-sm text-white/95">
            <AdviceIcon className="size-4 shrink-0" aria-hidden="true" />
            {ta(advice)}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/90">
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
          className="size-24 text-white/90 sm:size-36"
          monochrome
          decorative
        />
      </div>
    </section>
  );
}
