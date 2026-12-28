import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Cloudy,
  Moon,
  Snowflake,
  Sun,
  type LucideIcon,
} from "lucide-react";

export type ConditionKey =
  | "clear"
  | "mainlyClear"
  | "partlyCloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "freezingDrizzle"
  | "rain"
  | "heavyRain"
  | "freezingRain"
  | "snow"
  | "heavySnow"
  | "showers"
  | "snowShowers"
  | "thunderstorm"
  | "hailstorm"
  | "unknown";

export type Sky = "clear" | "cloudy" | "rain" | "snow" | "storm";

type Condition = {
  key: ConditionKey;
  icon: LucideIcon;
  nightIcon?: LucideIcon;
  tone: string;
  sky: Sky;
};

const sunny = "text-amber-500 dark:text-amber-300";
const cloud = "text-slate-500 dark:text-slate-300";
const wet = "text-sky-600 dark:text-sky-300";
const icy = "text-cyan-600 dark:text-cyan-200";
const stormy = "text-violet-600 dark:text-violet-300";

const groups: [number[], Condition][] = [
  [[0], { key: "clear", icon: Sun, nightIcon: Moon, tone: sunny, sky: "clear" }],
  [[1], { key: "mainlyClear", icon: CloudSun, nightIcon: CloudMoon, tone: sunny, sky: "clear" }],
  [[2], { key: "partlyCloudy", icon: CloudSun, nightIcon: CloudMoon, tone: sunny, sky: "clear" }],
  [[3], { key: "overcast", icon: Cloudy, tone: cloud, sky: "cloudy" }],
  [[45, 48], { key: "fog", icon: CloudFog, tone: cloud, sky: "cloudy" }],
  [[51, 53, 55], { key: "drizzle", icon: CloudDrizzle, tone: wet, sky: "rain" }],
  [[56, 57], { key: "freezingDrizzle", icon: CloudDrizzle, tone: icy, sky: "rain" }],
  [[61, 63], { key: "rain", icon: CloudRain, tone: wet, sky: "rain" }],
  [[65], { key: "heavyRain", icon: CloudRainWind, tone: wet, sky: "rain" }],
  [[66, 67], { key: "freezingRain", icon: CloudRain, tone: icy, sky: "rain" }],
  [[71, 73, 77], { key: "snow", icon: CloudSnow, tone: icy, sky: "snow" }],
  [[75], { key: "heavySnow", icon: Snowflake, tone: icy, sky: "snow" }],
  [[80, 81, 82], { key: "showers", icon: CloudRain, tone: wet, sky: "rain" }],
  [[85, 86], { key: "snowShowers", icon: CloudSnow, tone: icy, sky: "snow" }],
  [[95], { key: "thunderstorm", icon: CloudLightning, tone: stormy, sky: "storm" }],
  [[96, 99], { key: "hailstorm", icon: CloudHail, tone: stormy, sky: "storm" }],
];

const conditions = new Map<number, Condition>(
  groups.flatMap(([codes, condition]) =>
    codes.map((code) => [code, condition] as const),
  ),
);

const unknown: Condition = { key: "unknown", icon: Cloud, tone: cloud, sky: "cloudy" };

export function getCondition(code: number, isDay = true) {
  const condition = conditions.get(code) ?? unknown;
  return {
    ...condition,
    icon: isDay ? condition.icon : (condition.nightIcon ?? condition.icon),
  };
}

export function uvLevel(value: number) {
  if (value < 3) return "low";
  if (value < 6) return "moderate";
  if (value < 8) return "high";
  if (value < 11) return "veryHigh";
  return "extreme";
}

const compass = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;

export function windDirection(degrees: number) {
  return compass[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

export const aqiLevels = [
  { max: 50, key: "good", color: "#16a34a" },
  { max: 100, key: "moderate", color: "#ca8a04" },
  { max: 150, key: "sensitive", color: "#ea580c" },
  { max: 200, key: "unhealthy", color: "#dc2626" },
  { max: 300, key: "veryUnhealthy", color: "#9333ea" },
  { max: Infinity, key: "hazardous", color: "#9f1239" },
] as const;

export function aqiLevel(value: number) {
  return aqiLevels.find((level) => value <= level.max) ?? aqiLevels[5];
}
