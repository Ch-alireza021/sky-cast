import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import * as rootParams from "next/root-params";

import type faMessages from "../app/messages/fa.json";
import { routing, type Locale } from "./routing";

type MessageLoader = () => Promise<{ default: typeof faMessages }>;

const messageLoaders = {
  fa: () => import("../app/messages/fa.json"),
  en: () => import("../app/messages/en.json"),
} satisfies Record<Locale, MessageLoader>;

export default getRequestConfig(async ({ locale: override }) => {
  const requested = override ?? (await rootParams.locale());

  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const { default: messages } = await messageLoaders[locale]();

  return { locale, messages };
});
