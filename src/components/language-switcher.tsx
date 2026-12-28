"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const nextLocale = locale === "fa" ? "en" : "fa";

  return (
    <button
      type="button"
      onClick={() =>
        startTransition(() => router.replace(pathname, { locale: nextLocale }))
      }
      disabled={isPending}
      className="control"
      title={t("toggleLanguage")}
    >
      <Languages className="size-4" aria-hidden="true" />
      <span lang={nextLocale}>{nextLocale === "en" ? "English" : "فارسی"}</span>
    </button>
  );
}
