"use client";

import { motion } from "framer-motion";
import {
  Droplets,
  Wind,
  Gauge,
  Eye,
  Sunrise,
  Sunset,
  Cloud,
} from "lucide-react";
import type { CurrentWeather } from "@/types/weather";

interface MetricsGridProps {
  current: CurrentWeather;
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  index: number;
}

function MetricCard({ icon, label, value, sub, index }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      className="glass-card glass-card-hover flex flex-col gap-3 p-4"
    >
      <div className="flex items-center gap-2 text-white/50">
        <div className="metric-icon-wrapper">{icon}</div>
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div>
        <p className="font-display text-xl font-semibold text-white">{value}</p>
        {sub && <p className="mt-0.5 text-xs text-white/40">{sub}</p>}
      </div>
    </motion.div>
  );
}

function formatTime(unixTs: number): string {
  return new Date(unixTs * 1000).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

function windDirection(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function visibilityLabel(metres: number): string {
  if (metres >= 10000) return "Excellent";
  if (metres >= 5000) return "Good";
  if (metres >= 2000) return "Moderate";
  return "Poor";
}

export function MetricsGrid({ current }: MetricsGridProps) {
  const metrics = [
    {
      icon: <Droplets className="h-4 w-4 text-sky-400" />,
      label: "Humidity",
      value: `${current.humidity}%`,
      sub: current.humidity > 70 ? "High" : current.humidity > 40 ? "Comfortable" : "Low",
    },
    {
      icon: <Wind className="h-4 w-4 text-teal-400" />,
      label: "Wind",
      value: `${current.windSpeed.toFixed(1)} m/s`,
      sub: `${windDirection(current.windDeg)} · ${current.windDeg}°`,
    },
    {
      icon: <Gauge className="h-4 w-4 text-indigo-400" />,
      label: "Pressure",
      value: `${current.pressure} hPa`,
      sub: current.pressure > 1013 ? "High pressure" : "Low pressure",
    },
    {
      icon: <Eye className="h-4 w-4 text-amber-400" />,
      label: "Visibility",
      value:
        current.visibility >= 1000
          ? `${(current.visibility / 1000).toFixed(1)} km`
          : `${current.visibility} m`,
      sub: visibilityLabel(current.visibility),
    },
    {
      icon: <Cloud className="h-4 w-4 text-slate-400" />,
      label: "Cloud Cover",
      value: `${current.cloudiness}%`,
      sub: current.cloudiness < 20 ? "Clear" : current.cloudiness < 60 ? "Partly cloudy" : "Overcast",
    },
    {
      icon: <Sunrise className="h-4 w-4 text-orange-400" />,
      label: "Sunrise",
      value: formatTime(current.sunrise + current.timezoneOffset),
      sub: "Local time",
    },
    {
      icon: <Sunset className="h-4 w-4 text-rose-400" />,
      label: "Sunset",
      value: formatTime(current.sunset + current.timezoneOffset),
      sub: "Local time",
    },
    ...(current.windGust
      ? [{
          icon: <Wind className="h-4 w-4 text-purple-400" />,
          label: "Gusts",
          value: `${current.windGust.toFixed(1)} m/s`,
          sub: "Max wind gust",
        }]
      : []),
  ];

  return (
    <section aria-label="Atmospheric metrics">
      <h2 className="mb-3 text-sm font-medium uppercase tracking-widest text-white/40">
        Conditions
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.label} {...m} index={i} />
        ))}
      </div>
    </section>
  );
}
