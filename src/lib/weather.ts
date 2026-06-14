import { env } from "@/lib/env";
import type {
  OWMCurrentWeatherResponse,
  OWMForecastResponse,
  OWMGeoResult,
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  WeatherCondition,
  WeatherData,
  WeatherLocation,
  GeoSearchResult,
} from "@/types/weather";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const OWM_BASE = "https://api.openweathermap.org";
const ICON_BASE = "https://openweathermap.org/img/wn";

/** Cache weather data for 10 minutes on the server */
const WEATHER_REVALIDATE = 600;
/** Cache geocoding results for 1 hour (cities don't move) */
const GEO_REVALIDATE = 3600;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function owmUrl(path: string, params: Record<string, string | number>): string {
  const sp = new URLSearchParams({
    appid: env.OPENWEATHERMAP_API_KEY,
    units: "metric",
    ...Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    ),
  });
  return `${OWM_BASE}${path}?${sp.toString()}`;
}

async function owmFetch<T>(url: string, revalidate: number): Promise<T> {
  const res = await fetch(url, {
    next: { revalidate },
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "unknown error");
    throw new Error(
      `OWM API error ${res.status} ${res.statusText}: ${body}`
    );
  }

  return res.json() as Promise<T>;
}

function buildIconUrl(icon: string): string {
  return `${ICON_BASE}/${icon}@2x.png`;
}

function normaliseCondition(
  w: OWMCurrentWeatherResponse["weather"][0]
): WeatherCondition {
  return {
    id: w.id,
    main: w.main,
    description: w.description,
    icon: w.icon,
    iconUrl: buildIconUrl(w.icon),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Geocoding
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converts a city name string to up to `limit` matching locations.
 * Uses OWM Geocoding API v1.
 */
export async function geocodeCity(
  query: string,
  limit = 5
): Promise<GeoSearchResult[]> {
  const url = owmUrl("/geo/1.0/direct", { q: query, limit });
  const results = await owmFetch<OWMGeoResult[]>(url, GEO_REVALIDATE);

  return results.map((r) => ({
    name: r.name,
    state: r.state,
    country: r.local_names?.["en"] ?? r.name,
    countryCode: r.country,
    lat: r.lat,
    lon: r.lon,
    label: r.state
      ? `${r.name}, ${r.state}, ${r.country}`
      : `${r.name}, ${r.country}`,
  }));
}

/**
 * Reverse-geocodes lat/lon to a city name.
 */
export async function reverseGeocode(
  lat: number,
  lon: number
): Promise<GeoSearchResult | null> {
  const url = owmUrl("/geo/1.0/reverse", { lat, lon, limit: 1 });
  const results = await owmFetch<OWMGeoResult[]>(url, GEO_REVALIDATE);
  if (!results.length) return null;

  const r = results[0];
  return {
    name: r.name,
    state: r.state,
    country: r.local_names?.["en"] ?? r.name,
    countryCode: r.country,
    lat: r.lat,
    lon: r.lon,
    label: r.state
      ? `${r.name}, ${r.state}, ${r.country}`
      : `${r.name}, ${r.country}`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Current Weather
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchCurrentWeather(
  lat: number,
  lon: number
): Promise<{
  location: WeatherLocation;
  current: CurrentWeather;
}> {
  const url = owmUrl("/data/2.5/weather", { lat, lon });
  const raw = await owmFetch<OWMCurrentWeatherResponse>(url, WEATHER_REVALIDATE);

  const location: WeatherLocation = {
    name: raw.name,
    country: raw.sys.country,
    countryCode: raw.sys.country,
    lat: raw.coord.lat,
    lon: raw.coord.lon,
  };

  const current: CurrentWeather = {
    dt: raw.dt,
    temp: Math.round(raw.main.temp),
    feelsLike: Math.round(raw.main.feels_like),
    tempMin: Math.round(raw.main.temp_min),
    tempMax: Math.round(raw.main.temp_max),
    humidity: raw.main.humidity,
    pressure: raw.main.pressure,
    windSpeed: raw.wind.speed,
    windDeg: raw.wind.deg,
    windGust: raw.wind.gust,
    visibility: raw.visibility,
    cloudiness: raw.clouds.all,
    rain1h: raw.rain?.["1h"],
    snow1h: raw.snow?.["1h"],
    sunrise: raw.sys.sunrise,
    sunset: raw.sys.sunset,
    timezoneOffset: raw.timezone,
    condition: normaliseCondition(raw.weather[0]),
  };

  return { location, current };
}

// ─────────────────────────────────────────────────────────────────────────────
// Forecast (5-day / 3-hour → hourly + daily)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Derives a 7-day daily forecast from 3-hourly OWM forecast data.
 * Groups items by local date (using the timezone offset) and summarises each day.
 */
function buildDailyFromForecast(
  list: OWMForecastResponse["list"],
  timezoneOffset: number
): DailyForecast[] {
  // Group by local date string
  const byDate = new Map<string, OWMForecastResponse["list"]>();

  for (const item of list) {
    // Shift dt by timezone offset to get local midnight grouping
    const localTs = (item.dt + timezoneOffset) * 1000;
    const date = new Date(localTs).toISOString().slice(0, 10); // "YYYY-MM-DD"
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date)!.push(item);
  }

  const daily: DailyForecast[] = [];

  for (const [date, items] of byDate) {
    if (!items.length) continue;

    // Pick the midday slot (12:00) if present, else the median item
    const midday = items.find((i) => i.dt_txt.includes("12:00:00")) ?? items[Math.floor(items.length / 2)];

    const temps = items.map((i) => i.main.temp);
    const maxPop = Math.max(...items.map((i) => i.pop));
    const avgHumidity = Math.round(
      items.reduce((s, i) => s + i.main.humidity, 0) / items.length
    );
    const avgWind = parseFloat(
      (items.reduce((s, i) => s + i.wind.speed, 0) / items.length).toFixed(1)
    );
    const avgCloud = Math.round(
      items.reduce((s, i) => s + i.clouds.all, 0) / items.length
    );
    const totalRain = items.reduce(
      (s, i) => s + (i.rain?.["3h"] ?? 0),
      0
    );
    const totalSnow = items.reduce(
      (s, i) => s + (i.snow?.["3h"] ?? 0),
      0
    );

    daily.push({
      dt: midday.dt,
      date,
      tempMin: Math.round(Math.min(...temps)),
      tempMax: Math.round(Math.max(...temps)),
      humidity: avgHumidity,
      windSpeed: avgWind,
      cloudiness: avgCloud,
      pop: parseFloat(maxPop.toFixed(2)),
      rain: totalRain > 0 ? parseFloat(totalRain.toFixed(1)) : undefined,
      snow: totalSnow > 0 ? parseFloat(totalSnow.toFixed(1)) : undefined,
      condition: normaliseCondition(midday.weather[0]),
    });
  }

  return daily.slice(0, 7);
}

export async function fetchForecast(
  lat: number,
  lon: number
): Promise<{ hourly: HourlyForecast[]; daily: DailyForecast[] }> {
  const url = owmUrl("/data/2.5/forecast", { lat, lon, cnt: 40 });
  const raw = await owmFetch<OWMForecastResponse>(url, WEATHER_REVALIDATE);

  // Hourly: first 24 entries (72 h worth, trimmed to next 24 h = 8 x 3-h slots)
  const hourly: HourlyForecast[] = raw.list.slice(0, 8).map((item) => ({
    dt: item.dt,
    temp: Math.round(item.main.temp),
    feelsLike: Math.round(item.main.feels_like),
    humidity: item.main.humidity,
    windSpeed: item.wind.speed,
    cloudiness: item.clouds.all,
    pop: parseFloat(item.pop.toFixed(2)),
    rain3h: item.rain?.["3h"],
    snow3h: item.snow?.["3h"],
    condition: normaliseCondition(item.weather[0]),
    pod: item.sys.pod,
  }));

  // Daily: aggregate all 40 slots into days
  const daily = buildDailyFromForecast(raw.list, raw.city.timezone);

  return { hourly, daily };
}

// ─────────────────────────────────────────────────────────────────────────────
// Combined — fetches current + forecast in parallel
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchWeatherData(
  lat: number,
  lon: number
): Promise<WeatherData> {
  const [{ location, current }, { hourly, daily }] = await Promise.all([
    fetchCurrentWeather(lat, lon),
    fetchForecast(lat, lon),
  ]);

  return {
    location,
    current,
    hourly,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}
