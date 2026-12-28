"use client";

import { useTranslations } from "next-intl";
import { getCondition } from "../model/conditions";

export function ConditionIcon({
  code,
  isDay = true,
  className = "size-6",
  monochrome = false,
  decorative = false,
}: {
  code: number;
  isDay?: boolean;
  className?: string;
  monochrome?: boolean;
  decorative?: boolean;
}) {
  const t = useTranslations("conditions");
  const { icon: Icon, tone, key } = getCondition(code, isDay);
  return (
    <Icon
      className={`${className} shrink-0 ${monochrome ? "" : tone}`}
      strokeWidth={1.75}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": t(key) })}
    />
  );
}
