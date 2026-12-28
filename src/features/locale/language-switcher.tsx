"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSearch = () => window.location.search;
const serverSearch = () => "";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("common");
  const nextLocale = locale === "fa" ? "en" : "fa";
  const search = useSyncExternalStore(subscribe, clientSearch, serverSearch);

  return (
    <Link
      href={`/${nextLocale}${search}`}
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
