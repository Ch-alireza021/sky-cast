import type { NextRequest } from "next/server";
import { getWeather } from "@/features/weather/api/forecast";

function parseCoordinate(raw: string | null, limit: number) {
  if (!raw?.trim()) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || Math.abs(value) > limit) return null;
  // Rounding lets nearby requests share the same cache entry.
  return Math.round(value * 100) / 100;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const latitude = parseCoordinate(params.get("lat"), 90);
  const longitude = parseCoordinate(params.get("lon"), 180);

  if (latitude === null || longitude === null) {
    return Response.json({ error: "invalid_coordinates" }, { status: 400 });
  }

  try {
    return Response.json(await getWeather(latitude, longitude));
  } catch {
    return Response.json({ error: "upstream_unavailable" }, { status: 502 });
  }
}
