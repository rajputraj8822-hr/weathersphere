"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { CurrentWeather } from "@/types/weather";

interface WeatherBackgroundProps {
  current: CurrentWeather | null;
}

type WeatherTheme = {
  gradientClass: string;
  particleColor: string;
};

/**
 * Maps an OWM condition ID + time-of-day to a gradient class and particle color.
 * OWM condition ID groups:
 *   2xx = thunderstorm, 3xx = drizzle, 5xx = rain, 6xx = snow,
 *   7xx = atmosphere (fog/mist), 800 = clear, 8xx = clouds
 */
export function getWeatherTheme(
  conditionId: number,
  isDay: boolean
): WeatherTheme {
  const id = conditionId;

  if (id >= 200 && id < 300)
    return { gradientClass: "bg-weather-storm", particleColor: "oklch(0.75 0.10 280)" };
  if (id >= 300 && id < 600)
    return { gradientClass: "bg-weather-rain", particleColor: "oklch(0.70 0.08 230)" };
  if (id >= 600 && id < 700)
    return { gradientClass: "bg-weather-snow", particleColor: "oklch(0.95 0.02 210)" };
  if (id >= 700 && id < 800)
    return { gradientClass: "bg-weather-mist", particleColor: "oklch(0.80 0.04 220)" };
  if (id === 800)
    return isDay
      ? { gradientClass: "bg-weather-clear-day", particleColor: "oklch(0.90 0.15 80)" }
      : { gradientClass: "bg-weather-clear-night", particleColor: "oklch(0.85 0.05 270)" };
  // 801–804 clouds
  return { gradientClass: "bg-weather-clouds", particleColor: "oklch(0.80 0.04 240)" };
}

export function WeatherBackground({ current }: WeatherBackgroundProps) {
  const { gradientClass, particleColor } = useMemo(() => {
    if (!current)
      return { gradientClass: "bg-weather-clear-night", particleColor: "oklch(0.85 0.05 270)" };

    const now = Date.now() / 1000;
    const isDay = now > current.sunrise && now < current.sunset;
    return getWeatherTheme(current.condition.id, isDay);
  }, [current]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Gradient background */}
      <motion.div
        key={gradientClass}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className={`absolute inset-0 ${gradientClass}`}
      />

      {/* Floating orbs for visual depth */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.45, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${particleColor} 0%, transparent 70%)` }}
      />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.2, 0.35, 0.2] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${particleColor} 0%, transparent 70%)` }}
      />
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, -20, 0], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        className="absolute top-1/3 left-1/3 h-64 w-64 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${particleColor} 0%, transparent 70%)` }}
      />

      {/* Subtle noise overlay for texture */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "128px",
        }}
      />
    </div>
  );
}
