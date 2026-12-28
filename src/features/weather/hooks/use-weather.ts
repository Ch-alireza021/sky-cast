"use client";

import { useEffect, useState } from "react";
import { fetchWeather } from "../api/client";
import { placeKey } from "../model/places";
import type { Place, WeatherReport } from "../model/types";

type Result = { key: string; attempt: number; report: WeatherReport | null };

export function useWeather(place: Place | null) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = place ? placeKey(place) : null;
  const latitude = place?.latitude;
  const longitude = place?.longitude;

  useEffect(() => {
    if (key === null || latitude === undefined || longitude === undefined) return;
    const controller = new AbortController();
    fetchWeather({ latitude, longitude }, controller.signal)
      .then((report) => setResult({ key, attempt, report }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key, attempt, report: null });
      });
    return () => controller.abort();
  }, [key, latitude, longitude, attempt]);

  const current = result?.key === key ? result : null;
  const settled = current?.attempt === attempt;

  return {
    report: current?.report ?? null,
    loading: !settled,
    error: settled && current?.report === null,
    reload: () => setAttempt((value) => value + 1),
  };
}
