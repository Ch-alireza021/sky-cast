import type { Sky } from "./conditions";

export type SkyTheme = {
  card: string;
  muted: string;
  soft: string;
  icon: string;
  glow: string;
  button: string;
};

const buttonOnLight =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-black/10 px-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-black/15 focus-visible:outline-slate-900 disabled:opacity-60";

const buttonOnDark =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/15 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/25 focus-visible:outline-white disabled:opacity-60";

const dayThemes: Record<Sky, SkyTheme> = {
  clear: {
    card: "from-amber-300 via-yellow-300 to-sky-400 text-slate-900",
    muted: "text-slate-800/80",
    soft: "text-slate-800/90",
    icon: "text-amber-800/80",
    glow: "bg-white/40",
    button: buttonOnLight,
  },
  cloudy: {
    card: "from-slate-300 via-sky-200 to-slate-400 text-slate-900",
    muted: "text-slate-800/80",
    soft: "text-slate-800/90",
    icon: "text-slate-700/80",
    glow: "bg-white/35",
    button: buttonOnLight,
  },
  rain: {
    card: "from-sky-600 via-blue-700 to-slate-700 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
  snow: {
    card: "from-sky-100 via-cyan-100 to-slate-200 text-slate-800",
    muted: "text-slate-700/80",
    soft: "text-slate-700/90",
    icon: "text-sky-800/75",
    glow: "bg-white/50",
    button: buttonOnLight,
  },
  storm: {
    card: "from-indigo-700 via-slate-700 to-slate-900 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
};

const nightThemes: Record<Sky, SkyTheme> = {
  clear: {
    card: "from-indigo-950 via-blue-950 to-slate-950 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
  cloudy: {
    card: "from-slate-800 via-slate-900 to-slate-950 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
  rain: {
    card: "from-blue-950 via-slate-900 to-slate-950 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
  snow: {
    card: "from-slate-700 via-slate-800 to-slate-950 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
  storm: {
    card: "from-violet-950 via-slate-900 to-slate-950 text-white",
    muted: "text-white/85",
    soft: "text-white/90",
    icon: "text-white/90",
    glow: "bg-white/10",
    button: buttonOnDark,
  },
};

export function skyTheme(sky: Sky, isDay: boolean) {
  return (isDay ? dayThemes : nightThemes)[sky];
}
