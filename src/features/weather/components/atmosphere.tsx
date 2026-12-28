import {
  createAtmosphereScene,
  nightStars,
  type ParticleStyle,
  type RainDrop,
  type SnowFlake,
} from "../model/atmosphere-scene";
import type { Sky } from "../model/conditions";
import { Snowman } from "./snowman";

function Particles({
  className,
  items,
}: {
  className: string;
  items: { id: string; style: ParticleStyle }[];
}) {
  return (
    <div className={className}>
      {items.map((item) => (
        <span key={item.id} style={item.style} />
      ))}
    </div>
  );
}

export function Atmosphere({ sky, isDay }: { sky: Sky; isDay: boolean }) {
  const scene = createAtmosphereScene(sky, isDay);

  return (
    <div
      className="atmosphere pointer-events-none fixed inset-0 z-0 overflow-hidden"
      data-sky={scene.sky}
      data-day={scene.isDay ? "day" : "night"}
      aria-hidden="true"
    >
      <div className="atmosphere-glow" />
      {scene.clouds && (
        <div className="atmosphere-clouds">
          <span />
          <span />
          <span />
        </div>
      )}
      {scene.rain && (
        <Particles
          className={`atmosphere-rain ${scene.storm ? "is-storm" : ""}`}
          items={scene.rain satisfies RainDrop[]}
        />
      )}
      {scene.snow && (
        <>
          <Particles className="atmosphere-snow" items={scene.snow satisfies SnowFlake[]} />
          <Snowman />
        </>
      )}
      {scene.sun && <div className="atmosphere-sun" />}
      {scene.night && (
        <>
          <div className="atmosphere-moon" />
          <Particles className="atmosphere-stars" items={nightStars()} />
        </>
      )}
    </div>
  );
}
