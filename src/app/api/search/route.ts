import type { NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import { getPlace, searchPlaces } from "@/features/weather/api/forecast";
import { routing } from "@/i18n/routing";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const requested = params.get("locale");
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const id = params.get("id");
  const query = params.get("q")?.trim() ?? "";

  try {
    if (id !== null) {
      if (!/^\d{1,12}$/.test(id)) {
        return Response.json({ error: "invalid_id" }, { status: 400 });
      }
      return Response.json({ place: await getPlace(Number(id), locale) });
    }

    if (query.length < 2 || query.length > 100) {
      return Response.json({ error: "invalid_query" }, { status: 400 });
    }
    return Response.json({ results: await searchPlaces(query, locale) });
  } catch {
    return Response.json({ error: "upstream_unavailable" }, { status: 502 });
  }
}
