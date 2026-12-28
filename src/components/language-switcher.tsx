"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("common");
  const pathname = usePathname();
  const nextLocale = locale === "fa" ? "en" : "fa";

  return (
    <Link
      href={pathname}
      locale={nextLocale}
      hrefLang={nextLocale}
      className="control"
      title={t("toggleLanguage")}
    >
      <Languages className="hidden size-4 sm:block" aria-hidden="true" />
      <span lang={nextLocale} className="hidden sm:inline">
        {nextLocale === "en" ? "English" : "فارسی"}
      </span>
      <span lang={nextLocale} className="sm:hidden">
        {nextLocale === "en" ? "EN" : "فا"}
      </span>
    </Link>
  );
}
