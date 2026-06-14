"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function CurrentWeatherSkeleton() {
  return (
    <div className="glass-card p-6 sm:p-8">
      <div className="mb-4 flex items-start gap-2">
        <Skeleton className="mt-0.5 h-4 w-4 rounded-full bg-white/10" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-40 bg-white/10" />
          <Skeleton className="h-4 w-28 bg-white/8" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-36 bg-white/10" />
          <Skeleton className="h-5 w-24 bg-white/8" />
          <Skeleton className="h-4 w-20 bg-white/6" />
        </div>
        <Skeleton className="h-28 w-28 rounded-2xl bg-white/8" />
      </div>
      <div className="mt-4 flex gap-6 border-t border-white/10 pt-4">
        <Skeleton className="h-4 w-12 bg-white/8" />
        <Skeleton className="h-4 w-12 bg-white/8" />
        <Skeleton className="h-4 w-24 bg-white/6 ml-auto" />
      </div>
    </div>
  );
}

export function MetricsGridSkeleton() {
  return (
    <div>
      <Skeleton className="mb-3 h-3 w-20 bg-white/8" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="glass-card p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-10 rounded-xl bg-white/10" />
              <Skeleton className="h-3 w-16 bg-white/8" />
            </div>
            <Skeleton className="h-6 w-20 bg-white/10" />
            <Skeleton className="h-3 w-14 bg-white/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HourlyForecastSkeleton() {
  return (
    <div>
      <Skeleton className="mb-3 h-3 w-28 bg-white/8" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex shrink-0 flex-col items-center gap-2 rounded-2xl p-4 w-24 glass-card"
          >
            <Skeleton className="h-3 w-12 bg-white/10" />
            <Skeleton className="h-11 w-11 rounded-xl bg-white/10" />
            <Skeleton className="h-5 w-10 bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function WeeklyForecastSkeleton() {
  return (
    <div>
      <Skeleton className="mb-3 h-3 w-24 bg-white/8" />
      <div className="glass-card overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-5 py-4 ${i < 4 ? "border-b border-white/8" : ""}`}
          >
            <Skeleton className="h-4 w-8 bg-white/10" />
            <Skeleton className="h-9 w-9 rounded-xl bg-white/10" />
            <Skeleton className="hidden h-3 w-24 bg-white/8 sm:block" />
            <div className="ml-auto flex items-center gap-2">
              <Skeleton className="h-4 w-8 bg-white/8" />
              <Skeleton className="h-1.5 w-24 rounded-full bg-white/10" />
              <Skeleton className="h-4 w-8 bg-white/8" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
