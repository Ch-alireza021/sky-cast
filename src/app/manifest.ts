import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "اسکای‌کست | SkyCast",
    short_name: "SkyCast",
    description:
      "Current, hourly, and 7-day weather forecasts plus air quality for cities around the world.",
    start_url: "/fa",
    display: "standalone",
    background_color: "#eef4fb",
    theme_color: "#0369a1",
    lang: "fa",
    dir: "rtl",
    categories: ["weather", "utilities"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
