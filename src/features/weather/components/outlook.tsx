import { useLocale } from "next-intl";
import { CalendarClock } from "lucide-react";
import { Section } from "./section";
import type { WeatherReport } from "../model/types";
import type { WeatherFormat } from "../hooks/format";

export function Outlook({ report, format, city }: { report: WeatherReport; format: WeatherFormat; city: string }) {
  const fa = useLocale() === "fa";
  const today = report.daily[0];
  if (!today) return null;
  const wet = report.hourly.findIndex(h => (h.precipitationChance ?? 0) >= 50);
  const end = report.hourly.slice(wet + 1).find(h => (h.precipitationChance ?? 100) < 50);
  const walk = report.hourly.filter(h => h.isDay && h.code <= 3 && (h.precipitationChance ?? 100) < 30 && h.temperature >= 10 && h.temperature <= 28)
    .sort((a,b) => Math.abs(a.temperature - 20) - Math.abs(b.temperature - 20))[0];
  return <Section title={fa ? "چشم‌انداز امروز" : "Daily outlook"} icon={CalendarClock}>
    <p>{city} · {fa ? "بیشینهٔ امروز" : "High today"} {format.temp(today.max)}
      {report.yesterdayHigh != null && <> · {fa ? "بیشینهٔ دیروز" : "High yesterday"} {format.temp(report.yesterdayHigh)}</>}
    </p>
    {wet >= 0 && <p>{fa ? "احتمال بارش ۵۰٪ یا بیشتر از حدود" : "Precipitation chance ≥50% from around"} {format.time(report.hourly[wet].time)}
      {end && <> {fa ? "تا" : "until"} {format.time(end.time)}</>}
    </p>}
    {walk && <p>{fa ? "ساعت پیشنهادی پیاده‌روی" : "Suggested walking time"} · {format.time(walk.time)} · {format.temp(walk.temperature)}</p>}
  </Section>;
}
