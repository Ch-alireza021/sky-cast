import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { CalendarClock } from "lucide-react";
import { getCondition } from "../model/conditions";
import { Section } from "./section";
import type { WeatherReport } from "../model/types";
import type { WeatherFormat } from "../hooks/format";

export function Outlook({ report, format, city }: { report: WeatherReport; format: WeatherFormat; city: string }) {
  const fa = useLocale() === "fa";
  const conditions = useTranslations("conditions");
  const [failed, setFailed] = useState(false);
  const today = report.daily[0];
  if (!today) return null;
  const wet = report.hourly.findIndex(h => (h.precipitationChance ?? 0) >= 50);
  const end = report.hourly.slice(wet + 1).find(h => (h.precipitationChance ?? 100) < 50);
  const walk = report.hourly.filter(h => h.isDay && h.code <= 3 && (h.precipitationChance ?? 100) < 30 && h.temperature >= 10 && h.temperature <= 28)
    .sort((a,b) => Math.abs(a.temperature - 20) - Math.abs(b.temperature - 20))[0];
  async function saveCard() {
    setFailed(false);
    try {
      const logo = new Image();
      logo.src = "/branding/chizari-dark.png";
      await logo.decode();
      await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error();
      const gradient = ctx.createLinearGradient(0, 0, 900, 1350);
      gradient.addColorStop(0, report.current.isDay ? "#166891" : "#222845");
      gradient.addColorStop(1, "#071224");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1350);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.direction = fa ? "rtl" : "ltr";
      const line = (value: string, size: number, y: number) => {
        ctx.font = `600 ${size}px ${getComputedStyle(document.body).fontFamily}`;
        ctx.fillText(value, 540, y, 940);
      };
      line("SkyCast", 44, 125);
      line(city, 90, 350);
      line(format.fullDate(report.current.time), 40, 440);
      line(format.temp(report.current.temperature), 180, 680);
      line(conditions(getCondition(report.current.code).key), 56, 795);
      report.hourly.slice(1, 4).forEach((h, i) => line(format.time(h.time) + "   " + format.temp(h.temperature), 38, 925 + i * 65));
      ctx.drawImage(logo, 350, 1180, 380, 62.5);
      const link = document.createElement("a");
      link.download = "SkyCast-" + city + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      setFailed(true);
    }
  }
  return <Section title={fa ? "چشم‌انداز امروز" : "Daily outlook"} icon={CalendarClock}>
    <p>{city} · {fa ? "بیشینهٔ امروز" : "High today"} {format.temp(today.max)}
      {report.yesterdayHigh != null && <> · {fa ? "بیشینهٔ دیروز" : "High yesterday"} {format.temp(report.yesterdayHigh)}</>}
    </p>
    {wet >= 0 && <p>{fa ? "احتمال بارش ۵۰٪ یا بیشتر از حدود" : "Precipitation chance ≥50% from around"} {format.time(report.hourly[wet].time)}
      {end && <> {fa ? "تا" : "until"} {format.time(end.time)}</>}
    </p>}
    {walk && <p>{fa ? "ساعت پیشنهادی پیاده‌روی" : "Suggested walking time"} · {format.time(walk.time)} · {format.temp(walk.temperature)}</p>}
    <button className="mt-3 rounded-lg bg-accent-soft px-3 py-2" onClick={saveCard}>{fa ? "دانلود کارت هواشناسی" : "Download weather card"}</button>
    {failed && <p role="alert">{fa ? "دانلود تصویر ناموفق بود. دوباره تلاش کنید." : "Image download failed. Try again."}</p>}
  </Section>;
}
