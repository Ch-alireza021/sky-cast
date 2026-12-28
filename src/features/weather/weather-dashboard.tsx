"use client";

import { CloudSun, RefreshCw, TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Locale } from "@/i18n/routing";
import { AirQuality } from "./air-quality";
import { CurrentWeather } from "./current-weather";
import { DailyForecast } from "./daily-forecast";
import { useWeatherFormat } from "./format";
import { HourlyForecast } from "./hourly-forecast";
import { defaultPlace, placeSubtitle } from "./places";
import { useWeather } from "./use-weather";
import { WeatherDetails } from "./weather-details";

export function WeatherDashboard() {
  const locale = useLocale() as Locale;
  const t = useTranslations("weather");
  const tc = useTranslations("common");
  const place = defaultPlace(locale);
  const { report, loading, error, reload } = useWeather(place);
  const format = useWeatherFormat("celsius", report?.timezone);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-fg">
            <CloudSun className="size-6" aria-hidden="true" />
          </span>
          {tc("brand")}
        </div>
        <div className="ms-auto flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6" aria-busy={loading}>
        {error ? (
          <ErrorState onRetry={reload} />
        ) : !report ? (
          <Skeleton label={t("loading")} />
        ) : (
          <>
            <CurrentWeather
              name={place.name}
              subtitle={placeSubtitle(place, locale)}
              report={report}
              format={format}
              actions={
                <button
                  type="button"
                  onClick={reload}
                  disabled={loading}
                  aria-label={t("refresh")}
                  title={t("refresh")}
                  className={heroButton}
                >
                  <RefreshCw
                    className={`size-4 ${loading ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              }
            />
            <HourlyForecast report={report} format={format} />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <DailyForecast days={report.daily} format={format} />
              <div className="flex flex-col gap-6">
                <AirQuality air={report.airQuality} format={format} />
              </div>
            </div>
            <WeatherDetails report={report} format={format} />
          </>
        )}
      </main>

      <footer className="py-2 text-center text-sm text-muted">
        {t("source")}{" "}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Open-Meteo
        </a>
      </footer>
    </div>
  );
}

const heroButton =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/15 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/25 focus-visible:outline-white disabled:opacity-60";

function ErrorState({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("weather");
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <TriangleAlert className="size-10 text-danger" aria-hidden="true" />
      <h1 className="text-xl font-bold">{t("errorTitle")}</h1>
      <p className="max-w-md text-muted">{t("errorBody")}</p>
      <button type="button" onClick={onRetry} className="control mt-2">
        <RefreshCw className="size-4" aria-hidden="true" />
        {t("retry")}
      </button>
    </div>
  );
}

function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">{label}</span>
      {["h-72", "h-48", "h-96"].map((height) => (
        <div
          key={height}
          className={`card animate-pulse bg-surface-muted ${height}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
