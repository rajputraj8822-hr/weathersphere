// ─────────────────────────────────────────────────────────────────────────────
// OpenWeatherMap Raw API response shapes
// ─────────────────────────────────────────────────────────────────────────────

export interface OWMCoord {
  lat: number;
  lon: number;
}

export interface OWMWeatherCondition {
  id: number;
  /** e.g. "Rain", "Clear", "Clouds" */
  main: string;
  /** e.g. "light rain" */
  description: string;
  /** e.g. "10d" — append to https://openweathermap.org/img/wn/<icon>@2x.png */
  icon: string;
}

export interface OWMMain {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  sea_level?: number;
  grnd_level?: number;
  humidity: number;
}

export interface OWMWind {
  speed: number;
  deg: number;
  gust?: number;
}

export interface OWMClouds {
  all: number;
}

export interface OWMSys {
  type?: number;
  id?: number;
  country: string;
  sunrise: number;
  sunset: number;
}

export interface OWMRain {
  "1h"?: number;
  "3h"?: number;
}

export interface OWMSnow {
  "1h"?: number;
  "3h"?: number;
}

/** Response from `GET /data/2.5/weather` */
export interface OWMCurrentWeatherResponse {
  coord: OWMCoord;
  weather: OWMWeatherCondition[];
  base: string;
  main: OWMMain;
  visibility: number;
  wind: OWMWind;
  clouds: OWMClouds;
  rain?: OWMRain;
  snow?: OWMSnow;
  dt: number;
  sys: OWMSys;
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

export interface OWMForecastItem {
  dt: number;
  main: OWMMain;
  weather: OWMWeatherCondition[];
  clouds: OWMClouds;
  wind: OWMWind;
  visibility: number;
  pop: number;
  rain?: OWMRain;
  snow?: OWMSnow;
  sys: { pod: "d" | "n" };
  dt_txt: string;
}

export interface OWMForecastCity {
  id: number;
  name: string;
  coord: OWMCoord;
  country: string;
  population: number;
  timezone: number;
  sunrise: number;
  sunset: number;
}

/** Response from `GET /data/2.5/forecast` (5-day / 3-hour) */
export interface OWMForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: OWMForecastItem[];
  city: OWMForecastCity;
}

/** Single result from `GET /geo/1.0/direct` */
export interface OWMGeoResult {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

/** Array response from `GET /geo/1.0/reverse` */
export type OWMReverseGeoResponse = OWMGeoResult[];

// ─────────────────────────────────────────────────────────────────────────────
// Normalised app-level types (used throughout components & hooks)
// ─────────────────────────────────────────────────────────────────────────────

export interface WeatherLocation {
  name: string;
  /** Full country name, e.g. "India" */
  country: string;
  /** ISO 3166-1 alpha-2, e.g. "IN" */
  countryCode: string;
  state?: string;
  lat: number;
  lon: number;
}

/** Weather condition bag */
export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
  /** Full URL to the 2x OWM icon */
  iconUrl: string;
}

export interface CurrentWeather {
  /** Unix timestamp (seconds) */
  dt: number;
  /** Celsius */
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  /** 0–100 */
  humidity: number;
  /** hPa */
  pressure: number;
  /** m/s */
  windSpeed: number;
  /** degrees 0–360 */
  windDeg: number;
  windGust?: number;
  /** metres */
  visibility: number;
  /** 0–100 */
  cloudiness: number;
  /** mm/h */
  rain1h?: number;
  snow1h?: number;
  /** Unix timestamp */
  sunrise: number;
  /** Unix timestamp */
  sunset: number;
  /** IANA-style offset seconds */
  timezoneOffset: number;
  condition: WeatherCondition;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  cloudiness: number;
  /** 0–1 probability of precipitation */
  pop: number;
  rain3h?: number;
  snow3h?: number;
  condition: WeatherCondition;
  /** "d" | "n" */
  pod: "d" | "n";
}

export interface DailyForecast {
  /** Unix timestamp for noon of that day */
  dt: number;
  /** ISO date string e.g. "2024-06-15" */
  date: string;
  tempMin: number;
  tempMax: number;
  /** Average humidity for the day */
  humidity: number;
  windSpeed: number;
  cloudiness: number;
  /** Max pop across the day's slots */
  pop: number;
  rain?: number;
  snow?: number;
  /** Dominant condition of the day (most common or midday slot) */
  condition: WeatherCondition;
}

/** Full weather payload returned to clients via our API */
export interface WeatherData {
  location: WeatherLocation;
  current: CurrentWeather;
  /** Next 24 h in 3-h steps (8 items) */
  hourly: HourlyForecast[];
  /** 5-7 day outlook (one entry per day) */
  daily: DailyForecast[];
  /** ISO string of when this data was fetched */
  fetchedAt: string;
}

/** Single geocoding result sent to clients from /api/geo */
export interface GeoSearchResult {
  name: string;
  state?: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  /** Human-readable "City, Country" label for display */
  label: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// API route response wrappers
// ─────────────────────────────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
