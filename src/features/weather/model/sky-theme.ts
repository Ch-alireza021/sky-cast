import type { Sky } from "./conditions";

const daySkies: Record<Sky, string> = {
  clear: "from-sky-700 via-blue-700 to-indigo-800",
  cloudy: "from-slate-600 via-slate-700 to-slate-800",
  rain: "from-blue-800 via-slate-700 to-slate-900",
  snow: "from-cyan-800 via-sky-800 to-slate-800",
  storm: "from-indigo-900 via-slate-800 to-slate-950",
};

const nightSkies: Record<Sky, string> = {
  clear: "from-indigo-950 via-blue-950 to-slate-950",
  cloudy: "from-slate-800 via-slate-900 to-slate-950",
  rain: "from-blue-950 via-slate-900 to-slate-950",
  snow: "from-slate-700 via-slate-800 to-slate-950",
  storm: "from-violet-950 via-slate-900 to-slate-950",
};

export function skyGradient(sky: Sky, isDay: boolean) {
  return (isDay ? daySkies : nightSkies)[sky];
}
