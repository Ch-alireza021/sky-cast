"use client";

import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import type { WeatherFormat } from "../hooks/format";
import { useDeviceTimeZone, useNow } from "../hooks/use-now";
import {
  formatGmtOffset,
  offsetGap,
  zoneOffsetMinutes,
} from "../model/timezone";

function differenceLabel(
  diffMinutes: number,
  t: ReturnType<typeof useTranslations>,
  number: WeatherFormat["number"],
) {
  if (diffMinutes === 0) return t("sameTime");
  const { ahead, hours, minutes } = offsetGap(diffMinutes);
  if (hours === 0) {
    return t(ahead ? "aheadMinutes" : "behindMinutes", {
      minutes: number(minutes),
    });
  }
  if (minutes === 0) {
    return t(ahead ? "aheadHours" : "behindHours", { hours: number(hours) });
  }
  return t(ahead ? "aheadHoursMinutes" : "behindHoursMinutes", {
    hours: number(hours),
    minutes: number(minutes),
  });
}

export function PlaceClock({
  timezone,
  format,
}: {
  timezone: string;
  format: WeatherFormat;
}) {
  const t = useTranslations("weather");
  const now = useNow();
  const localZone = useDeviceTimeZone();

  if (!now || !localZone) {
    return <p className="mt-2 min-h-6" aria-hidden="true" />;
  }

  const at = new Date(now * 1000);
  const cityOffset = zoneOffsetMinutes(timezone, at);
  const localOffset = zoneOffsetMinutes(localZone, at);
  const diff = cityOffset - localOffset;
  const gmt = formatGmtOffset(cityOffset, format.number);
  const relative = differenceLabel(diff, t, format.number);

  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm opacity-90">
      <span className="inline-flex items-center gap-1.5 font-semibold">
        <Clock className="size-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">{t("localTime")}</span>
        <time dateTime={at.toISOString()} dir="ltr">
          {format.time(now)}
        </time>
      </span>
      <span dir="ltr" title={t("gmtOffset", { offset: gmt })}>
        {gmt}
      </span>
      <span>{relative}</span>
    </p>
  );
}
