const PARTS = {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
} as const;

/** Offset of an IANA zone from GMT at `at`, in minutes. East of GMT is positive. */
export function zoneOffsetMinutes(timeZone: string, at: Date) {
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone, ...PARTS })
        .formatToParts(at)
        .map((part) => [part.type, part.value]),
    );
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );
    const minutes = Math.round((asUtc - at.getTime()) / 60_000);
    return minutes === 0 ? 0 : minutes;
  } catch {
    return 0;
  }
}

export function formatGmtOffset(
  minutes: number,
  number: (value: number, digits?: number) => string,
) {
  if (minutes === 0) return "GMT";
  const sign = minutes > 0 ? "+" : "-";
  const abs = Math.abs(minutes);
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;
  if (mins === 0) return `GMT${sign}${number(hours)}`;
  const padded = mins < 10 ? `${number(0)}${number(mins)}` : number(mins);
  return `GMT${sign}${number(hours)}:${padded}`;
}

export function offsetGap(diffMinutes: number) {
  const abs = Math.abs(diffMinutes);
  return {
    ahead: diffMinutes > 0,
    hours: Math.floor(abs / 60),
    minutes: abs % 60,
  };
}
