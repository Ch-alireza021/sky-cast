"use client";

import {
  Check,
  CloudSun,
  Link2,
  LoaderCircle,
  LocateFixed,
  RefreshCw,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LanguageSwitcher } from "@/features/locale/language-switcher";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import type { Locale } from "@/i18n/routing";
import { SITE_AUTHOR } from "@/lib/site";
import { AirQuality } from "./air-quality";
import { Atmosphere } from "./atmosphere";
import { CitySearch } from "./city-search";
import {
  clipboardAvailable,
  clipboardUnavailable,
  copyCurrentLink,
  noClipboardSubscribe,
} from "../model/clipboard";
import { reverseGeocode } from "../api/client";
import { getCondition } from "../model/conditions";
import { skyTheme } from "../model/sky-theme";
import { CurrentWeather } from "./current-weather";
import { Outlook } from "./outlook";
import { DailyForecast } from "./daily-forecast";
import { useWeatherFormat } from "../hooks/format";
import { HourlyForecast } from "./hourly-forecast";
import { placeLabel } from "../model/place-label";
import { defaultPlace, placeKey, placeSubtitle } from "../model/places";
import { updatePreferences, usePreferences } from "../hooks/preferences";
import { SavedCities } from "./saved-cities";
import type { Place } from "../model/types";
import { useLocalizedPlaces } from "../hooks/use-localized-places";
import { useSharedPlace } from "../hooks/use-shared-place";
import { useWeather } from "../hooks/use-weather";
import { WeatherDetails } from "./weather-details";

const selectPlace = (place: Place) =>
  updatePreferences((current) => ({ ...current, selected: place }));

const removePlace = (place: Place) =>
  updatePreferences((current) => ({
    ...current,
    saved: current.saved.filter((item) => placeKey(item) !== placeKey(place)),
  }));

const savePlace = (place: Place) =>
  updatePreferences((current) => ({
    ...current,
    saved: [place, ...current.saved.filter((item) => placeKey(item) !== placeKey(place))],
  }));

export function WeatherDashboard() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);
  const locale = useLocale() as Locale;
  const t = useTranslations("weather");
  const tc = useTranslations("common");
  const tl = useTranslations("location");
  const ts = useTranslations("saved");
  const preferences = usePreferences();
  useLocalizedPlaces(preferences, locale);
  useSharedPlace(preferences, locale);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<"denied" | "unavailable" | null>(
    null,
  );

  const place = preferences ? (preferences.selected ?? defaultPlace(locale)) : null;
  const unit = preferences?.unit ?? "celsius";
  const saved = preferences?.saved ?? [];
  const { report, loading, error, reload } = useWeather(place);
  const format = useWeatherFormat(unit, report?.timezone);

  const nameOf = (item: Place) => placeLabel(item, tl("current"));
  const sky = report ? getCondition(report.current.code, report.current.isDay).sky : null;
  const hero = sky && report ? skyTheme(sky, report.current.isDay) : null;
  const heroButton = hero?.button ?? "";
  const isSaved = !!place && saved.some((item) => placeKey(item) === placeKey(place));
  const nextUnit = unit === "celsius" ? "fahrenheit" : "celsius";
  const unitLabel = t("unit", { unit: nextUnit === "celsius" ? "°C" : "°F" });

  const choose = (next: Place) => {
    setLocationError(null);
    selectPlace(next);
  };

  const locate = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("unavailable");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const found = await reverseGeocode(coords.latitude, coords.longitude, locale);
        selectPlace(found);
        setLocating(false);
      },
      (failure) => {
        setLocationError(
          failure.code === failure.PERMISSION_DENIED ? "denied" : "unavailable",
        );
        setLocating(false);
      },
      { timeout: 10_000, maximumAge: 300_000 },
    );
  };

  return (
    <>
      {sky && report && <Atmosphere sky={sky} isDay={report.current.isDay} />}
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-base font-bold sm:text-lg">
          <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-fg">
            <CloudSun className="size-6" aria-hidden="true" />
          </span>
          {tc("brand")}
        </div>
        <div className="order-last flex w-full gap-2 lg:order-none lg:mx-4 lg:w-auto lg:flex-1">
          <CitySearch locale={locale} onSelect={choose} />
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            aria-label={locating ? tl("locating") : tl("use")}
            title={tl("use")}
            className="control"
          >
            {locating ? (
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => updatePreferences((current) => ({ ...current, unit: nextUnit }))}
            aria-label={unitLabel}
            title={unitLabel}
            className="control"
            dir="ltr"
          >
            {unit === "celsius" ? "°C" : "°F"}
          </button>
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6" aria-busy={loading}>
        {locationError && (
          <div
            role="alert"
            className="card flex items-center gap-3 border-danger/40 px-4 py-3 text-sm"
          >
            <TriangleAlert className="size-4 shrink-0 text-danger" aria-hidden="true" />
            <p className="flex-1">{tl(locationError)}</p>
            <button
              type="button"
              onClick={() => setLocationError(null)}
              aria-label={tl("dismiss")}
              className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-muted"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
        {error ? (
          <ErrorState onRetry={reload} />
        ) : !report || !place ? (
          <Skeleton label={t("loading")} />
        ) : (
          <>
            <CurrentWeather
              name={nameOf(place)}
              subtitle={placeSubtitle(place, locale)}
              report={report}
              format={format}
              actions={
                <>
                <CopyLinkButton className={heroButton} />
                <button
                  type="button"
                  onClick={() => (isSaved ? removePlace(place) : savePlace(place))}
                  aria-pressed={isSaved}
                  title={ts(isSaved ? "remove" : "save", { city: nameOf(place) })}
                  className={heroButton}
                >
                  <Star
                    className={`size-4 ${isSaved ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                  {ts(isSaved ? "savedLabel" : "saveLabel")}
                </button>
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
                </>
              }
            />
            <Outlook report={report} format={format} city={nameOf(place)} />
            <HourlyForecast report={report} format={format} />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <DailyForecast days={report.daily} format={format} />
              <div className="flex flex-col gap-6">
                <AirQuality air={report.airQuality} format={format} />
                <SavedCities
                  places={saved}
                  selected={place}
                  locale={locale}
                  nameOf={nameOf}
                  onSelect={choose}
                  onRemove={removePlace}
                />
              </div>
            </div>
            <WeatherDetails report={report} format={format} />
          </>
        )}
      </main>

      <footer className="flex flex-col items-center gap-3 py-4 text-center text-muted">
        <a
          href={SITE_AUTHOR.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${t("designedBy")} ${t("designer")}`}
          className="rounded-sm transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <Image
            src="/branding/chizari-light.png"
            alt=""
            width={608}
            height={100}
            className="h-auto w-44 sm:w-52 dark:hidden"
          />
          <Image
            src="/branding/chizari-dark.png"
            alt=""
            width={608}
            height={100}
            className="hidden h-auto w-44 sm:w-52 dark:block"
          />
        </a>
        <p className="text-xs">
          {t("source")}{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-accent underline-offset-4 hover:underline"
          >
            Open-Meteo
          </a>
        </p>
      </footer>
    </div>
    </>
  );
}

function CopyLinkButton({ className }: { className: string }) {
  const t = useTranslations("weather");
  const canCopy = useSyncExternalStore(
    noClipboardSubscribe,
    clipboardAvailable,
    clipboardUnavailable,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!canCopy) return null;

  return (
    <button
      type="button"
      onClick={() => {
        void copyCurrentLink().then(
          () => setCopied(true),
          () => {},
        );
      }}
      aria-label={copied ? t("copied") : t("copyLink")}
      title={copied ? t("copied") : t("copyLink")}
      className={className}
    >
      {copied ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <Link2 className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}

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
