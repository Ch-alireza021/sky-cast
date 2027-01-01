import type { Locale } from "@/i18n/routing";

export type Place = {
  /** Open-Meteo geocoding id, absent for device locations. */
  id: number | null;
  latitude: number;
  longitude: number;
  name: string;
  region?: string;
  country?: string;
  locale: Locale;
};

export type CurrentWeather = {
  time: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  isDay: boolean;
  code: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  pressure: number;
  visibility: number | null;
  uvIndex: number | null;
  precipitation: number;
  cloudCover: number;
};

export type HourlyForecast = {
  time: number;
  temperature: number;
  code: number;
  precipitationChance: number | null;
  isDay: boolean;
};

export type DailyForecast = {
  time: number;
  code: number;
  max: number;
  min: number;
  precipitationChance: number | null;
  sunrise: number;
  sunset: number;
  uvIndexMax: number | null;
};

export type AirQuality = {
  aqi: number;
  pm25: number | null;
  pm10: number | null;
};

export type WeatherReport = {
  timezone: string;
  yesterdayHigh?: number | null;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  airQuality: AirQuality | null;
};

export type TemperatureUnit = "celsius" | "fahrenheit";
