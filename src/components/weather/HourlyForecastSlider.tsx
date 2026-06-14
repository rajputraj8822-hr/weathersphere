"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Droplets } from "lucide-react";
import type { HourlyForecast } from "@/types/weather";

interface HourlyForecastSliderProps {
  hourly: HourlyForecast[];
}

function formatHour(unixTs: number): string {
  return new Date(unixTs * 1000).toLocaleTimeString("en-US", {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });
}

function HourCard({ item, index }: { item: HourlyForecast; index: number }) {
  const isNow = index === 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className={`
        flex shrink-0 flex-col items-center gap-2 rounded-2xl px-4 py-4 w-24
        ${
          isNow
            ? "border border-sky-400/40 bg-sky-500/15 text-white"
            : "glass-card text-white/70"
        }
      `}
    >
      <span className="text-xs font-medium">
        {isNow ? "Now" : formatHour(item.dt)}
      </span>

      <img
        src={item.condition.iconUrl}
        alt={item.condition.description}
        width={44}
        height={44}
        className="h-11 w-11 object-contain drop-shadow-sm"
        loading="lazy"
        referrerPolicy="no-referrer"
      />

      <span className="font-display text-lg font-bold text-white">
        {item.temp}°
      </span>

      {item.pop > 0 && (
        <span className="flex items-center gap-0.5 text-[11px] text-sky-300">
          <Droplets className="h-3 w-3" />
          {Math.round(item.pop * 100)}%
        </span>
      )}
    </motion.div>
  );
}

export function HourlyForecastSlider({
  hourly,
}: HourlyForecastSliderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: dir === "left" ? -192 : 192,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label="Hourly forecast">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase tracking-widest text-white/40">
          Hourly Forecast
        </h2>

        <div className="flex gap-1">
          <button
            onClick={() => scroll("left")}
            className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white/70"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            onClick={() => scroll("right")}
            className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white/70"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-none pb-2"
        role="list"
        aria-label="Hourly weather cards"
      >
        {hourly.map((item, i) => (
          <div key={item.dt} role="listitem">
            <HourCard item={item} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}