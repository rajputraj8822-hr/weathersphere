"use client";

import { Suspense } from "react";
import { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LocateFixed, Star, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { WeatherBackground } from "@/components/weather/WeatherBackground";
import { CurrentWeatherCard } from "@/components/weather/CurrentWeatherCard";
import { MetricsGrid } from "@/components/weather/MetricsGrid";
import { HourlyForecastSlider } from "@/components/weather/HourlyForecastSlider";
import { WeeklyForecastCards } from "@/components/weather/WeeklyForecastCards";
import { LoginModal } from "@/components/auth/LoginModal";
import { FavoriteCitiesPanel } from "@/components/favorites/FavoriteCitiesPanel";
import {
  CurrentWeatherSkeleton,
  MetricsGridSkeleton,
  HourlyForecastSkeleton,
  WeeklyForecastSkeleton,
} from "@/components/weather/WeatherSkeletons";
import { useWeather } from "@/hooks/use-weather";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useAuth } from "@/components/providers/AuthProvider";
import { toast } from "sonner";
import type { GeoSearchResult } from "@/types/weather";

// Default city: London
const DEFAULT_LAT = 51.5074;
const DEFAULT_LON = -0.1278;

// ─── Inner component that uses useSearchParams ───────────────────────────────
function HomeContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [lat, setLat] = useState<number>(DEFAULT_LAT);
  const [lon, setLon] = useState<number>(DEFAULT_LON);
  const [loginOpen, setLoginOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);

  // Open login modal if redirected with ?authRequired=1
  useEffect(() => {
    if (searchParams.get("authRequired") === "1") {
      setLoginOpen(true);
    }
  }, [searchParams]);

  const { data, isLoading, isValidating, error, refresh } = useWeather({ lat, lon });
  const geo = useGeolocation();

  const handleCitySelect = useCallback((city: GeoSearchResult) => {
    setLat(city.lat);
    setLon(city.lon);
    // Record search history for authenticated users (fire-and-forget)
    if (isAuthenticated) {
      fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: city.name,
          cityName: city.name,
          country: city.country,
          countryCode: city.countryCode,
          lat: city.lat,
          lon: city.lon,
        }),
      }).catch(() => {});
    }
  }, [isAuthenticated]);

  const handleLocate = useCallback(() => {
    if (geo.status === "requesting") return;
    geo.request();
  }, [geo]);

  useEffect(() => {
    if (geo.status === "granted" && geo.lat != null && geo.lon != null) {
      setLat(geo.lat);
      setLon(geo.lon);
      toast.success("Location detected");
    } else if (geo.status === "denied") {
      toast.error("Location access denied");
    } else if (geo.status === "error") {
      toast.error(geo.error ?? "Location error");
    }
  }, [geo.status, geo.lat, geo.lon, geo.error]);

  const handleFavourite = useCallback(async () => {
    if (!isAuthenticated) {
      setLoginOpen(true);
      return;
    }
    if (!data) return;
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityName: data.location.name,
          country: data.location.country,
          countryCode: data.location.countryCode,
          lat,
          lon,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      toast.success(`${data.location.name} added to favourites ★`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed";
      toast.error(msg.includes("duplicate") ? "Already in favourites" : msg);
    }
  }, [isAuthenticated, data, lat, lon]);

  return (
    <>
      <WeatherBackground current={data?.current ?? null} />

      <Navbar
        onCitySelect={handleCitySelect}
        onAuthClick={() => setLoginOpen(true)}
        onFavoritesClick={() => setFavOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-24 pb-8 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-24 text-center"
            >
              <AlertCircle className="h-12 w-12 text-rose-400" />
              <h2 className="font-display text-xl font-semibold text-white">
                Could not load weather
              </h2>
              <p className="text-sm text-white/50 max-w-sm">{error.message}</p>
              <Button
                onClick={refresh}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                Try again
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col gap-6"
            >
              {/* Action bar */}
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLocate}
                  disabled={geo.status === "requesting"}
                  className="text-white/60 hover:text-white hover:bg-white/10 gap-1.5"
                  aria-label="Detect my location"
                  id="locate-me-btn"
                >
                  <LocateFixed
                    className={`h-4 w-4 ${geo.status === "requesting" ? "animate-pulse text-sky-400" : ""}`}
                  />
                  <span className="hidden sm:inline">My Location</span>
                </Button>

                {data && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleFavourite}
                    className="text-white/60 hover:text-amber-400 hover:bg-amber-400/10 gap-1.5"
                    aria-label="Save to favourites"
                    id="favourite-city-btn"
                  >
                    <Star className="h-4 w-4" />
                    <span className="hidden sm:inline">Favourite</span>
                  </Button>
                )}
              </div>

              {isLoading ? <CurrentWeatherSkeleton /> : data ? (
                <CurrentWeatherCard
                  location={data.location}
                  current={data.current}
                  onRefresh={refresh}
                  isRefreshing={isValidating}
                />
              ) : null}

              {isLoading ? <MetricsGridSkeleton /> : data ? (
                <MetricsGrid current={data.current} />
              ) : null}

              {isLoading ? <HourlyForecastSkeleton /> : data ? (
                <HourlyForecastSlider hourly={data.hourly} />
              ) : null}

              {isLoading ? <WeeklyForecastSkeleton /> : data ? (
                <WeeklyForecastCards daily={data.daily} />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <FavoriteCitiesPanel
        open={favOpen}
        onClose={() => setFavOpen(false)}
        onCitySelect={handleCitySelect}
      />
    </>
  );
}

// ─── Page export wrapped in Suspense (required by useSearchParams) ────────────
export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
