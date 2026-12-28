import type { Sky } from "./conditions";

export type ParticleStyle = {
  insetInlineStart: string;
  animationDelay: string;
  animationDuration?: string;
  height?: string;
  width?: string;
  top?: string;
};

export type RainDrop = {
  id: string;
  style: ParticleStyle;
};

export type SnowFlake = {
  id: string;
  style: ParticleStyle;
};

export type Star = {
  id: string;
  style: ParticleStyle;
};

export type AtmosphereScene = {
  sky: Sky;
  isDay: boolean;
  storm: boolean;
  rain: RainDrop[] | null;
  snow: SnowFlake[] | null;
  clouds: boolean;
  night: boolean;
  sun: boolean;
};

const rainDrops: RainDrop[] = Array.from({ length: 42 }, (_, index) => {
  const x = (index * 17 + 4) % 100;
  const delay = (index % 14) * 0.11;
  return {
    id: `rain-${index}`,
    style: {
      insetInlineStart: `${x}%`,
      height: `${16 + (index % 4) * 8}px`,
      animationDelay: `${delay}s`,
      animationDuration: `${0.65 + (index % 5) * 0.12}s`,
    },
  };
});

const snowFlakes: SnowFlake[] = Array.from({ length: 34 }, (_, index) => {
  const size = 4 + (index % 4) * 2;
  return {
    id: `snow-${index}`,
    style: {
      insetInlineStart: `${(index * 29 + 6) % 100}%`,
      width: `${size}px`,
      height: `${size}px`,
      animationDelay: `${(index % 12) * 0.45}s`,
      animationDuration: `${7 + (index % 6)}s`,
    },
  };
});

const stars: Star[] = Array.from({ length: 28 }, (_, index) => {
  const size = index % 5 === 0 ? 3 : 2;
  return {
    id: `star-${index}`,
    style: {
      insetInlineStart: `${(index * 37 + 5) % 96}%`,
      top: `${(index * 19 + 4) % 58}%`,
      width: `${size}px`,
      height: `${size}px`,
      animationDelay: `${(index % 8) * 0.35}s`,
    },
  };
});

export function nightStars() {
  return stars;
}

/** Builds the background layers for the current sky. Rendering stays in the view. */
export function createAtmosphereScene(sky: Sky, isDay: boolean): AtmosphereScene {
  const raining = sky === "rain" || sky === "storm";
  return {
    sky,
    isDay,
    storm: sky === "storm",
    rain: raining ? rainDrops : null,
    snow: sky === "snow" ? snowFlakes : null,
    clouds: sky === "cloudy",
    night: !isDay,
    sun: isDay && sky === "clear",
  };
}
