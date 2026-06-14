"use client";

import useSWR from "swr";
import type { WeatherData, ApiResponse } from "@/types/weather";

const WEATHER_REVALIDATE = 600; // 10 min

async function fetchWeather(
  url: string
): Promise<WeatherData> {
  const res = await fetch(url);
  const json: ApiResponse<WeatherData> = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

interface UseWeatherOptions {
  lat: number | null;
  lon: number | null;
}

export interface UseWeatherResult {
  data: WeatherData | undefined;
  isLoading: boolean;
  isValidating: boolean;
  error: Error | null;
  refresh: () => void;
}

/**
 * SWR-powered hook that fetches current + forecast weather data
 * from our server-side proxy routes.
 *
 * @example
 * const { data, isLoading, error } = useWeather({ lat: 28.6, lon: 77.2 });
 */
export function useWeather({ lat, lon }: UseWeatherOptions): UseWeatherResult {
  const key =
    lat != null && lon != null
      ? `/api/weather/current?lat=${lat}&lon=${lon}`
      : null;

  const { data: current, isLoading: cl, isValidating: cv, error: ce, mutate: cm } = useSWR<
    { location: WeatherData["location"]; current: WeatherData["current"] },
    Error
  >(
    key,
    async (url: string) => {
      const res = await fetch(url);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    { revalidateOnFocus: false, refreshInterval: WEATHER_REVALIDATE * 1000 }
  );

  const forecastKey =
    lat != null && lon != null
      ? `/api/weather/forecast?lat=${lat}&lon=${lon}`
      : null;

  const { data: forecast, isLoading: fl, isValidating: fv, error: fe, mutate: fm } = useSWR<
    { hourly: WeatherData["hourly"]; daily: WeatherData["daily"] },
    Error
  >(
    forecastKey,
    async (url: string) => {
      const res = await fetch(url);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    { revalidateOnFocus: false, refreshInterval: WEATHER_REVALIDATE * 1000 }
  );

  const combined: WeatherData | undefined =
    current && forecast
      ? {
          location: current.location,
          current: current.current,
          hourly: forecast.hourly,
          daily: forecast.daily,
          fetchedAt: new Date().toISOString(),
        }
      : undefined;

  return {
    data: combined,
    isLoading: cl || fl,
    isValidating: cv || fv,
    error: ce ?? fe ?? null,
    refresh: () => { cm(); fm(); },
  };
}
