import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildLocaleMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const requested = await getLocale();
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildLocaleMetadata({
    locale,
    title: t("notFoundTitle"),
    description: t("description"),
    index: false,
  });
}

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">{t("notFound")}</h1>
      <Link href="/" className="control">
        {t("backHome")}
      </Link>
    </main>
  );
}
