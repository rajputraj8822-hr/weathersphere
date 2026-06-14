"use client";

import { motion } from "framer-motion";
import { MapPin, RefreshCw } from "lucide-react";
import type { CurrentWeather, WeatherLocation } from "@/types/weather";

interface CurrentWeatherCardProps {
  location: WeatherLocation;
  current: CurrentWeather;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

function formatTime(unixTs: number, offsetSeconds: number): string {
  const date = new Date((unixTs + offsetSeconds) * 1000);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    hour12: true,
  });
}

function getLocalTime(offsetSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  return formatTime(now, offsetSeconds);
}

export function CurrentWeatherCard({
  location,
  current,
  onRefresh,
  isRefreshing = false,
}: CurrentWeatherCardProps) {
  const localTime = getLocalTime(current.timezoneOffset);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-card relative overflow-hidden p-6 sm:p-8"
    >
      {/* Refresh button */}
      {onRefresh && (
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label="Refresh weather"
          id="weather-refresh-btn"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-white/40 transition-all hover:bg-white/10 hover:text-white/70 disabled:opacity-40"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </button>
      )}

      {/* Location + time */}
      <div className="mb-4 flex items-start gap-2">
        <MapPin
          className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
          aria-hidden="true"
        />
        <div>
          <h1 className="font-display text-2xl font-bold leading-tight text-white">
            {location.name}
          </h1>
          <p className="text-sm text-white/50">
            {location.country} · {localTime} local time
          </p>
        </div>
      </div>

      {/* Temperature + icon row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-end gap-1">
            <span className="font-display text-8xl font-bold leading-none text-white tabular-nums">
              {current.temp}
            </span>
            <span className="mb-4 text-4xl font-light text-white/60">
              °C
            </span>
          </div>

          <p className="mt-2 text-lg capitalize text-white/70">
            {current.condition.description}
          </p>

          <p className="text-sm text-white/40">
            Feels like {current.feelsLike}°C
          </p>
        </div>

        {/* Weather icon */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="shrink-0"
        >
          <img
            src={current.condition.iconUrl}
            alt={current.condition.description}
            width={120}
            height={120}
            className="drop-shadow-[0_0_20px_rgba(147,197,253,0.4)] object-contain"
            loading="lazy"
          />
        </motion.div>
      </div>

      {/* Hi / Lo strip */}
      <div className="mt-4 flex gap-6 border-t border-white/10 pt-4 text-sm text-white/60">
        <span>
          <span className="text-white/40">H </span>
          <span className="font-medium text-white">
            {current.tempMax}°
          </span>
        </span>

        <span>
          <span className="text-white/40">L </span>
          <span className="font-medium text-white">
            {current.tempMin}°
          </span>
        </span>

        <span className="ml-auto text-white/40">
          Updated{" "}
          {new Date(current.dt * 1000).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })}
        </span>
      </div>
    </motion.div>
  );
}