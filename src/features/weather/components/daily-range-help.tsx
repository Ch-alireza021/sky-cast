"use client";

import { CircleHelp, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useRef } from "react";

export function DailyRangeHelp() {
  const locale = useLocale();
  const t = useTranslations("weather");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const sample = (value: number) =>
    `${new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
      useGrouping: false,
    }).format(value)}°`;

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t("dailyHelp")}
        title={t("dailyHelp")}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-fg"
      >
        <CircleHelp className="size-4" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="help-dialog card w-[min(24rem,calc(100vw-2rem))] p-5 text-fg"
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-base font-bold">
            {t("dailyHelpTitle")}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={t("dailyHelpClose")}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-muted"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm" aria-hidden="true">
          <span className="w-9 text-end text-muted">{sample(12)}</span>
          <div className="relative h-1.5 flex-1 rounded-full bg-surface-muted">
            <div className="absolute inset-y-0 start-[18%] w-[54%] rounded-full bg-linear-to-r from-sky-400 to-amber-400 rtl:bg-linear-to-l" />
          </div>
          <span className="w-9 font-semibold">{sample(21)}</span>
        </div>
        <ul className="mt-4 list-disc space-y-2 ps-5 text-sm leading-6 text-muted">
          <li>{t("dailyHelpMinMax")}</li>
          <li>{t("dailyHelpBar")}</li>
          <li>{t("dailyHelpColor")}</li>
          <li>{t("dailyHelpScale")}</li>
        </ul>
      </dialog>
    </>
  );
}
