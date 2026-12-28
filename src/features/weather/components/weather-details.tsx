"use client";

import {
  Cloud,
  Droplets,
  Eye,
  Gauge,
  Navigation2,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { uvLevel, windDirection } from "../model/conditions";
import type { WeatherFormat } from "../hooks/format";
import type { WeatherReport } from "../model/types";

function Detail({
  label,
  icon: Icon,
  value,
  note,
}: {
  label: string;
  icon: LucideIcon;
  value: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="card flex min-w-0 flex-col gap-2 p-4">
      <dt className="flex items-center gap-2 text-sm font-medium text-muted">
        <Icon className="size-4 shrink-0 text-accent" aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-lg leading-snug font-semibold">{value}</dd>
      {note && <dd className="text-sm text-muted">{note}</dd>}
    </div>
  );
}

export function WeatherDetails({
  report,
  format,
}: {
  report: WeatherReport;
  format: WeatherFormat;
}) {
  const t = useTranslations("weather");
  const { current } = report;
  const today = report.daily[0];

  return (
    <section>
      <h2 className="sr-only">{t("details")}</h2>
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-4">
        <Detail
          label={t("humidity")}
          icon={Droplets}
          value={format.percent(current.humidity)}
        />
        <Detail
          label={t("wind")}
          icon={Wind}
          value={format.speed(current.windSpeed)}
          note={
            <>
              <span className="flex items-center gap-1.5">
                <Navigation2
                  className="size-3.5 shrink-0"
                  style={{ transform: `rotate(${current.windDirection + 180}deg)` }}
                  aria-hidden="true"
                />
                {t(`directions.${windDirection(current.windDirection)}`)}
              </span>
              <span className="block">
                {t("gusts", { value: format.speed(current.windGusts) })}
              </span>
            </>
          }
        />
        <Detail
          label={t("uv")}
          icon={Sun}
          value={
            current.uvIndex == null ? t("unavailable") : format.number(current.uvIndex, 1)
          }
          note={
            current.uvIndex == null ? undefined : (
              <>
                <span className="block">{t(`uvLevels.${uvLevel(current.uvIndex)}`)}</span>
                {today?.uvIndexMax != null && (
                  <span className="block">
                    {t("uvMax", { value: format.number(today.uvIndexMax, 1) })}
                  </span>
                )}
              </>
            )
          }
        />
        <Detail
          label={t("pressure")}
          icon={Gauge}
          value={format.pressure(current.pressure)}
        />
        <Detail
          label={t("visibility")}
          icon={Eye}
          value={
            current.visibility == null
              ? t("unavailable")
              : format.distance(current.visibility)
          }
        />
        <Detail
          label={t("precipitation")}
          icon={Umbrella}
          value={format.precipitation(current.precipitation)}
        />
        <Detail
          label={t("cloudCover")}
          icon={Cloud}
          value={format.percent(current.cloudCover)}
        />
        {today && (
          <Detail
            label={t("sun")}
            icon={Sunrise}
            value={
              <span className="flex flex-col gap-1 text-base">
                <span className="flex items-center gap-2" title={t("sunrise")}>
                  <Sunrise className="size-4 text-amber-500" aria-hidden="true" />
                  <span className="sr-only">{t("sunrise")}</span>
                  {format.time(today.sunrise)}
                </span>
                <span className="flex items-center gap-2" title={t("sunset")}>
                  <Sunset className="size-4 text-orange-500" aria-hidden="true" />
                  <span className="sr-only">{t("sunset")}</span>
                  {format.time(today.sunset)}
                </span>
              </span>
            }
          />
        )}
      </dl>
    </section>
  );
}
