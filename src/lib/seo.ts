import "server-only";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPlace } from "@/features/weather/api/forecast";
import { placeFromSearch } from "@/features/weather/model/place-url";
import type { Place } from "@/features/weather/model/types";
import { routing, type Locale } from "@/i18n/routing";
import { absoluteUrl, getSiteUrl, SITE_AUTHOR, SITE_BRAND } from "@/lib/site";

type SearchValue = string | string[] | undefined;

export type WeatherSearchParams = {
  lat?: SearchValue;
  lon?: SearchValue;
  id?: SearchValue;
};

function firstParam(value: SearchValue) {
  return Array.isArray(value) ? value[0] : value;
}

export function weatherQuery(search: WeatherSearchParams) {
  const lat = firstParam(search.lat);
  const lon = firstParam(search.lon);
  const id = firstParam(search.id);
  if (!lat || !lon) return "";

  const params = new URLSearchParams({ lat, lon });
  if (id && /^\d{1,12}$/.test(id)) params.set("id", id);
  return `?${params.toString()}`;
}

function localePath(locale: Locale, query: string) {
  return `/${locale}${query}`;
}

function languageAlternates(query: string) {
  return {
    fa: localePath("fa", query),
    en: localePath("en", query),
    "x-default": localePath(routing.defaultLocale, query),
  };
}

async function reverseGeocodeName(
  latitude: number,
  longitude: number,
  locale: Locale,
) {
  const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("localityLanguage", locale);

  const response = await fetch(url, {
    next: { revalidate: 86_400 },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return "";

  const data = (await response.json()) as {
    city?: string;
    locality?: string;
  };
  return data.city || data.locality || "";
}

export async function resolveSearchPlace(
  search: WeatherSearchParams,
  locale: Locale,
): Promise<Place | null> {
  const query = weatherQuery(search);
  if (!query) return null;

  const parsed = placeFromSearch(query.slice(1), locale);
  if (!parsed) return null;

  try {
    if (parsed.id != null) return await getPlace(parsed.id, locale);
    const name = await reverseGeocodeName(
      parsed.latitude,
      parsed.longitude,
      locale,
    );
    return name ? { ...parsed, name } : parsed;
  } catch {
    return parsed;
  }
}

export async function buildLocaleMetadata({
  locale,
  query = "",
  title,
  description,
  index = true,
}: {
  locale: Locale;
  query?: string;
  title?: string;
  description?: string;
  index?: boolean;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const brand = SITE_BRAND[locale];
  const pageTitle = title ? `${title} | ${brand}` : t("title");
  const pageDescription = description ?? t("description");
  const path = localePath(locale, query);
  const ogLocale = locale === "fa" ? "fa_IR" : "en_US";
  const alternateLocale = locale === "fa" ? "en_US" : "fa_IR";

  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: brand,
    title: pageTitle,
    description: pageDescription,
    keywords: t("keywords")
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean),
    authors: [{ name: SITE_AUTHOR.name, url: SITE_AUTHOR.url }],
    creator: SITE_AUTHOR.name,
    publisher: brand,
    category: "weather",
    referrer: "origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: path,
      languages: languageAlternates(query),
    },
    openGraph: {
      type: "website",
      siteName: brand,
      locale: ogLocale,
      alternateLocale,
      url: path,
      title: pageTitle,
      description: pageDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
    },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
    appleWebApp: {
      capable: true,
      title: brand,
      statusBarStyle: "black-translucent",
    },
  };
}

export function websiteJsonLd(locale: Locale, description: string) {
  const brand = SITE_BRAND[locale];
  const url = absoluteUrl(`/${locale}`);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${absoluteUrl("/")}#website`,
        name: brand,
        url: absoluteUrl("/"),
        inLanguage: ["fa", "en"],
        description,
        publisher: { "@id": `${absoluteUrl("/")}#organization` },
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: brand,
        url,
        description,
        applicationCategory: "WeatherApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        inLanguage: locale,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        author: {
          "@type": "Person",
          name: SITE_AUTHOR.name,
          url: SITE_AUTHOR.url,
        },
      },
      {
        "@type": "Organization",
        "@id": `${absoluteUrl("/")}#organization`,
        name: brand,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/icon.svg"),
      },
    ],
  };
}
