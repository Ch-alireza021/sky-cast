"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import type { TemperatureUnit } from "../model/types";

export function useWeatherFormat(unit: TemperatureUnit, timezone = "UTC") {
  const locale = useLocale();
  const t = useTranslations("weather.units");

  return useMemo(() => {
    const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
    const imperial = unit === "fahrenheit";
    const number = (value: number, digits = 0) =>
      new Intl.NumberFormat(intlLocale, {
        maximumFractionDigits: digits,
        useGrouping: false,
      }).format(Object.is(Math.round(value), -0) && digits === 0 ? 0 : value);

    const date = (time: number, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(intlLocale, {
        timeZone: timezone,
        calendar: locale === "fa" ? "persian" : "gregory",
        ...options,
      }).format(new Date(time * 1000));

    const percentFormat = new Intl.NumberFormat(intlLocale, {
      style: "percent",
      maximumFractionDigits: 0,
    });

    return {
      number,
      percent: (value: number) => percentFormat.format(value / 100),
      temp: (celsius: number) =>
        `\u2066${number(imperial ? (celsius * 9) / 5 + 32 : celsius)}°\u2069`,
      speed: (kmh: number) =>
        imperial
          ? t("mph", { value: number(kmh * 0.621371) })
          : t("kmh", { value: number(kmh) }),
      distance: (meters: number) =>
        imperial
          ? t("mi", { value: number(meters / 1609.34, 1) })
          : t("km", { value: number(meters / 1000, 1) }),
      pressure: (hpa: number) => t("hpa", { value: number(hpa) }),
      precipitation: (mm: number) =>
        imperial
          ? t("in", { value: number(mm / 25.4, 2) })
          : t("mm", { value: number(mm, 1) }),
      particles: (value: number) => t("ugm3", { value: number(value, 1) }),
      time: (unix: number) =>
        date(unix, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
      // Daily entries start at local midnight; shift into the day to stay clear of DST edges.
      weekday: (unix: number) => date(unix + 21_600, { weekday: "long" }),
      dayMonth: (unix: number) =>
        date(unix + 21_600, { day: "numeric", month: "short" }),
      fullDate: (unix: number) =>
        date(unix, { weekday: "long", day: "numeric", month: "long" }),
    };
  }, [locale, t, timezone, unit]);
}

export type WeatherFormat = ReturnType<typeof useWeatherFormat>;
