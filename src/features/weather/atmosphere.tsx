import type { Sky } from "./conditions";

const rainDrops = [6, 16, 27, 38, 49, 61, 72, 84, 93];
const snowFlakes = [12, 28, 46, 63, 79, 91];
const stars = [
  { x: 8, y: 12 },
  { x: 18, y: 28 },
  { x: 31, y: 10 },
  { x: 44, y: 22 },
  { x: 57, y: 8 },
  { x: 69, y: 26 },
  { x: 81, y: 14 },
  { x: 92, y: 30 },
];

export function Atmosphere({ sky, isDay }: { sky: Sky; isDay: boolean }) {
  const rain = sky === "rain" || sky === "storm";
  const snow = sky === "snow";
  const nightSky = sky === "clear" && !isDay;

  return (
    <div
      className="atmosphere pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      data-sky={sky}
      data-day={isDay ? "day" : "night"}
      aria-hidden="true"
    >
      <div className="atmosphere-glow" />
      {rain && (
        <div className={`atmosphere-rain ${sky === "storm" ? "is-storm" : ""}`}>
          {rainDrops.map((start, index) => (
            <span
              key={start}
              style={{
                insetInlineStart: `${start}%`,
                animationDelay: `${index * 0.16}s`,
              }}
            />
          ))}
        </div>
      )}
      {snow && (
        <div className="atmosphere-snow">
          {snowFlakes.map((start, index) => (
            <span
              key={start}
              style={{
                insetInlineStart: `${start}%`,
                animationDelay: `${index * 0.7}s`,
              }}
            />
          ))}
        </div>
      )}
      {nightSky && (
        <div className="atmosphere-stars">
          {stars.map((star) => (
            <span
              key={`${star.x}-${star.y}`}
              style={{
                insetInlineStart: `${star.x}%`,
                top: `${star.y}%`,
                animationDelay: `${star.x / 40}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
