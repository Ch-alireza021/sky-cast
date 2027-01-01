import "server-only";
import type { Locale } from "@/i18n/routing";
import type { AirQuality, Place, WeatherReport } from "../model/types";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1";

type GeoResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
};

type ForecastResponse = {
  timezone: string;
  current: Record<string, number | null> & { time: number };
  hourly: {
    time: number[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: (number | null)[];
    is_day: number[];
  };
  daily: {
    time: number[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    sunrise: number[];
    sunset: number[];
    uv_index_max: (number | null)[];
  };
};

type AirResponse = {
  current?: {
    us_aqi?: number | null;
    pm2_5?: number | null;
    pm10?: number | null;
  };
};

async function getJson<T>(
  base: string,
  params: Record<string, string | number>,
  revalidate: number,
): Promise<T> {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Upstream request failed with ${response.status}`);
  }
  return (await response.json()) as T;
}

const clean = (text?: string) => text?.replace(/[\u200e\u200f]/g, "").trim();

function toPlace(result: GeoResult, locale: Locale): Place {
  return {
    id: result.id,
    latitude: result.latitude,
    longitude: result.longitude,
    name: clean(result.name) ?? result.name,
    region: clean(result.admin1),
    country: clean(result.country),
    locale,
  };
}

export async function searchPlaces(query: string, locale: Locale) {
  const data = await getJson<{ results?: GeoResult[] }>(
    `${GEO_URL}/search`,
    { name: query, count: 12, language: locale, format: "json" },
    86_400,
  );
  const seen = new Set<string>();
  return (data.results ?? [])
    .map((result) => toPlace(result, locale))
    .filter((place) => {
      const key = `${place.name}|${place.region}|${place.country}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 6);
}

export async function getPlace(id: number, locale: Locale) {
  const data = await getJson<GeoResult>(
    `${GEO_URL}/get`,
    { id, language: locale },
    86_400,
  );
  return toPlace(data, locale);
}

async function getAirQuality(
  latitude: number,
  longitude: number,
): Promise<AirQuality | null> {
  try {
    const { current } = await getJson<AirResponse>(
      AIR_URL,
      { latitude, longitude, current: "us_aqi,pm2_5,pm10" },
      600,
    );
    if (current?.us_aqi == null) return null;
    return {
      aqi: current.us_aqi,
      pm25: current.pm2_5 ?? null,
      pm10: current.pm10 ?? null,
    };
  } catch {
    return null;
  }
}

export async function getWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherReport> {
  const [forecast, airQuality] = await Promise.all([
    getJson<ForecastResponse>(
      FORECAST_URL,
      {
        latitude,
        longitude,
        timezone: "auto",
        timeformat: "unixtime",
        forecast_days: 7,
        past_days: 1,
        forecast_hours: 26,
        current: [
          "temperature_2m",
          "apparent_temperature",
          "relative_humidity_2m",
          "is_day",
          "weather_code",
          "wind_speed_10m",
          "wind_direction_10m",
          "wind_gusts_10m",
          "pressure_msl",
          "visibility",
          "uv_index",
          "precipitation",
          "cloud_cover",
        ].join(","),
        hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
        daily: [
          "weather_code",
          "temperature_2m_max",
          "temperature_2m_min",
          "precipitation_probability_max",
          "sunrise",
          "sunset",
          "uv_index_max",
        ].join(","),
      },
      600,
    ),
    getAirQuality(latitude, longitude),
  ]);

  const { current, hourly, daily } = forecast;
  const value = (key: string) => current[key] ?? 0;

  const start = Math.max(
    0,
    hourly.time.findIndex((time) => time + 3600 > current.time),
  );

  return {
    timezone: forecast.timezone,
    current: {
      time: current.time,
      temperature: value("temperature_2m"),
      feelsLike: value("apparent_temperature"),
      humidity: value("relative_humidity_2m"),
      isDay: current.is_day === 1,
      code: value("weather_code"),
      windSpeed: value("wind_speed_10m"),
      windDirection: value("wind_direction_10m"),
      windGusts: value("wind_gusts_10m"),
      pressure: value("pressure_msl"),
      visibility: current.visibility ?? null,
      uvIndex: current.uv_index ?? null,
      precipitation: value("precipitation"),
      cloudCover: value("cloud_cover"),
    },
    hourly: hourly.time.slice(start, start + 24).map((time, offset) => {
      const i = start + offset;
      return {
        time,
        temperature: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
        precipitationChance: hourly.precipitation_probability[i] ?? null,
        isDay: hourly.is_day[i] === 1,
      };
    }),
    daily: daily.time.map((time, i) => ({
      time,
      code: daily.weather_code[i],
      max: daily.temperature_2m_max[i],
      min: daily.temperature_2m_min[i],
      precipitationChance: daily.precipitation_probability_max[i] ?? null,
      sunrise: daily.sunrise[i],
      sunset: daily.sunset[i],
      uvIndexMax: daily.uv_index_max[i] ?? null,
    })).slice(1),
    yesterdayHigh: daily.temperature_2m_max[0] ?? null,
    airQuality,
  };
}
