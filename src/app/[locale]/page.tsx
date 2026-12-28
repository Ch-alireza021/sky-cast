import { Suspense } from "react";
import { WeatherDashboard } from "@/features/weather";

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <WeatherDashboard />
    </Suspense>
  );
}
