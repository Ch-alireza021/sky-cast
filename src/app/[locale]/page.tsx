import { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { WeatherDashboard } from "@/features/weather";
import { routing } from "@/i18n/routing";
import {
  buildLocaleMetadata,
  resolveSearchPlace,
  weatherQuery,
  type WeatherSearchParams,
} from "@/lib/seo";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const search = (await searchParams) as WeatherSearchParams;
  const query = weatherQuery(search);
  const place = await resolveSearchPlace(search, locale);
  const t = await getTranslations({ locale, namespace: "meta" });

  if (place?.name) {
    return buildLocaleMetadata({
      locale,
      query,
      title: t("cityTitle", { city: place.name }),
      description: t("cityDescription", { city: place.name }),
    });
  }

  return buildLocaleMetadata({ locale, query });
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <WeatherDashboard />
    </Suspense>
  );
}
