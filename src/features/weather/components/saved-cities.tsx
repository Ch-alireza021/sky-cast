"use client";

import { Star, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { placeKey, placeSubtitle } from "../model/places";
import { Section } from "./section";
import type { Place } from "../model/types";

export function SavedCities({
  places,
  selected,
  locale,
  nameOf,
  onSelect,
  onRemove,
}: {
  places: Place[];
  selected: Place;
  locale: Locale;
  nameOf: (place: Place) => string;
  onSelect: (place: Place) => void;
  onRemove: (place: Place) => void;
}) {
  const t = useTranslations("saved");
  const selectedKey = placeKey(selected);

  return (
    <Section title={t("title")} icon={Star} className="flex-1">
      {places.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <ul className="scroll-row flex max-h-64 flex-col gap-2 overflow-y-auto">
          {places.map((place) => {
            const key = placeKey(place);
            const current = key === selectedKey;
            const name = nameOf(place);
            return (
              <li
                key={key}
                className={`flex items-center rounded-xl ${
                  current ? "bg-accent-soft ring-1 ring-accent ring-inset" : "bg-surface-muted"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(place)}
                  aria-current={current ? "true" : undefined}
                  className="min-w-0 flex-1 cursor-pointer rounded-xl px-3 py-2.5 text-start"
                >
                  <span className="block truncate text-sm font-semibold">{name}</span>
                  <span className="block truncate text-xs text-muted">
                    {placeSubtitle(place, locale)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(place)}
                  aria-label={t("remove", { city: name })}
                  title={t("remove", { city: name })}
                  className="me-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface hover:text-danger"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
