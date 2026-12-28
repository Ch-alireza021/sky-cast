import { Suspense } from "react";
import { WeatherDashboard } from "@/features/weather/weather-dashboard";

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <WeatherDashboard />
    </Suspense>
  );
}
