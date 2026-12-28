import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function HomePage() {
  const t = await getTranslations("common");
  return (
    <main className="mx-auto flex max-w-6xl items-center justify-between p-6">
      <h1 className="text-2xl font-bold">{t("brand")}</h1>
      <div className="flex gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </main>
  );
}
