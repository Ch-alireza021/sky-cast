"use client";

import { Leaf } from "lucide-react";
import { useTranslations } from "next-intl";
import { aqiLevel, aqiLevels } from "../model/conditions";
import type { WeatherFormat } from "../hooks/format";
import { Section } from "./section";
import type { AirQuality as Air } from "../model/types";

export function AirQuality({
  air,
  format,
}: {
  air: Air | null;
  format: WeatherFormat;
}) {
  const t = useTranslations("air");

  if (!air) {
    return (
      <Section title={t("title")} icon={Leaf}>
        <p className="text-sm text-muted">{t("unavailable")}</p>
      </Section>
    );
  }

  const level = aqiLevel(air.aqi);
  const particles = [
    ["PM2.5", air.pm25],
    ["PM10", air.pm10],
  ] as const;

  return (
    <Section title={t("title")} icon={Leaf}>
      <div className="flex items-baseline gap-3">
        <p className="text-4xl font-semibold">{format.number(air.aqi)}</p>
        <p className="text-sm text-muted" dir="ltr">
          US AQI
        </p>
      </div>
      <p className="mt-1 flex items-center gap-2 font-semibold">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: level.color }}
          aria-hidden="true"
        />
        {t(`levels.${level.key}`)}
      </p>
      <div className="relative mt-4" aria-hidden="true">
        <div className="flex h-2 overflow-hidden rounded-full">
          {aqiLevels.map((item) => (
            <span key={item.key} className="flex-1" style={{ background: item.color }} />
          ))}
        </div>
        <span
          className="absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full border-2 border-surface bg-fg ltr:-translate-x-1/2 rtl:translate-x-1/2"
          style={{ insetInlineStart: `${markerPosition(air.aqi)}%` }}
        />
      </div>
      <dl className="mt-5 grid gap-2 text-sm">
        {particles.map(([label, value]) =>
          value == null ? null : (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-muted" dir="ltr">
                {label}
              </dt>
              <dd className="text-end font-medium">{format.particles(value)}</dd>
            </div>
          ),
        )}
      </dl>
    </Section>
  );
}

function markerPosition(aqi: number) {
  const bounds = [0, 50, 100, 150, 200, 300, 500];
  const value = Math.min(Math.max(aqi, 0), 500);
  const index = Math.min(
    bounds.findIndex((bound, i) => i > 0 && value <= bound) - 1,
    5,
  );
  const within = (value - bounds[index]) / (bounds[index + 1] - bounds[index]);
  return ((index + within) / 6) * 100;
}
