"use client";

import { LoaderCircle, MapPin, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n/routing";
import { fetchPlaces } from "../api/client";
import { placeSubtitle } from "../model/places";
import type { Place } from "../model/types";

type SearchResult = { query: string; places: Place[] | null };

export function CitySearch({
  locale,
  onSelect,
}: {
  locale: Locale;
  onSelect: (place: Place) => void;
}) {
  const t = useTranslations("search");
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState<SearchResult | null>(null);
  const query = value.trim();
  const enabled = query.length >= 2;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchPlaces(query, locale, controller.signal)
        .then((places) => setResult({ query, places }))
        .catch(() => {
          if (!controller.signal.aborted) setResult({ query, places: null });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, query, locale]);

  const settled = result?.query === query ? result : null;
  const places = settled?.places ?? [];
  const expanded = open && enabled;

  const choose = (place: Place) => {
    onSelect(place);
    setValue("");
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!places.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) =>
        index < 0 && step < 0
          ? places.length - 1
          : (index + step + places.length) % places.length,
      );
    } else if (event.key === "Enter" && expanded) {
      event.preventDefault();
      choose(places[Math.max(active, 0)]);
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <Search
        className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label={t("label")}
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          expanded && active >= 0 && places[active] ? `${listId}-${active}` : undefined
        }
        autoComplete="off"
        maxLength={100}
        placeholder={t("placeholder")}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="h-11 w-full rounded-xl border border-line bg-surface ps-10 pe-10 text-sm placeholder:text-muted focus-visible:border-accent"
      />
      {value && (
        <button
          type="button"
          aria-label={t("clear")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setValue("");
            inputRef.current?.focus();
          }}
          className="absolute end-1.5 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-muted"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
      <div
        hidden={!expanded}
        className="card absolute inset-x-0 top-full z-30 mt-2 overflow-hidden p-1.5"
      >
        {!expanded ? null : !settled ? (
          <p role="status" className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            {t("loading")}
          </p>
        ) : settled.places === null ? (
          <p role="alert" className="px-3 py-2.5 text-sm text-danger">
            {t("error")}
          </p>
        ) : places.length === 0 ? (
          <p role="status" className="px-3 py-2.5 text-sm text-muted">
            {t("empty", { query })}
          </p>
        ) : null}
        <ul id={listId} role="listbox" aria-label={t("label")}>
          {places.map((place, index) => (
            <li
              key={place.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(place)}
              onMouseEnter={() => setActive(index)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${
                index === active ? "bg-accent-soft" : ""
              }`}
            >
              <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{place.name}</span>
                <span className="block truncate text-xs text-muted">
                  {placeSubtitle(place, locale)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
