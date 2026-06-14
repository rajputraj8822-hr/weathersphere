"use client";

import { motion } from "framer-motion";
import { Droplets } from "lucide-react";
import type { DailyForecast } from "@/types/weather";

interface WeeklyForecastCardsProps {
  daily: DailyForecast[];
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDay(dateStr: string, index: number): string {
  if (index === 0) return "Today";

  const d = new Date(dateStr + "T12:00:00Z");
  return DAY_NAMES[d.getUTCDay()];
}

function TempBar({
  min,
  max,
  globalMin,
  globalMax,
}: {
  min: number;
  max: number;
  globalMin: number;
  globalMax: number;
}) {
  const range = globalMax - globalMin || 1;
  const leftPct = ((min - globalMin) / range) * 100;
  const widthPct = ((max - min) / range) * 100;

  return (
    <div className="relative h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${widthPct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="absolute top-0 h-full rounded-full"
        style={{
          left: `${leftPct}%`,
          background:
            "linear-gradient(90deg, oklch(0.65 0.15 200), oklch(0.80 0.18 75))",
        }}
      />
    </div>
  );
}

export function WeeklyForecastCards({
  daily,
}: WeeklyForecastCardsProps) {
  const temps = daily.flatMap((d) => [d.tempMin, d.tempMax]);
  const globalMin = Math.min(...temps);
  const globalMax = Math.max(...temps);

  return (
    <section aria-label="7-day forecast">
      <h2 className="mb-3 text-sm font-medium uppercase tracking-widest text-white/40">
        7-Day Forecast
      </h2>

      <div className="glass-card overflow-hidden">
        {daily.map((day, i) => (
          <motion.div
            key={day.date}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className={`
              flex items-center gap-4 px-5 py-3.5
              ${i < daily.length - 1 ? "border-b border-white/8" : ""}
              transition-colors duration-150 hover:bg-white/5
            `}
          >
            {/* Day */}
            <span className="w-10 shrink-0 text-sm font-medium text-white/80">
              {formatDay(day.date, i)}
            </span>

            {/* Weather Icon */}
            <img
              src={day.condition.iconUrl}
              alt={day.condition.description}
              title={day.condition.description}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 object-contain"
              loading="lazy"
              referrerPolicy="no-referrer"
            />

            {/* Description */}
            <span className="hidden flex-1 truncate text-xs capitalize text-white/50 sm:block">
              {day.condition.description}
            </span>

            {/* Rain chance */}
            {day.pop > 0.1 && (
              <span className="flex w-12 items-center justify-end gap-0.5 text-xs text-sky-300">
                <Droplets className="h-3 w-3 shrink-0" />
                {Math.round(day.pop * 100)}%
              </span>
            )}

            {/* Temperature Range */}
            <div className="ml-auto flex items-center gap-2">
              <span className="w-8 text-right text-sm text-white/40">
                {day.tempMin}°
              </span>

              <TempBar
                min={day.tempMin}
                max={day.tempMax}
                globalMin={globalMin}
                globalMax={globalMax}
              />

              <span className="w-8 text-left text-sm font-medium text-white">
                {day.tempMax}°
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}