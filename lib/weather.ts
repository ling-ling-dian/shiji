import { readWeatherCache, writeWeatherCache } from "./db";
import type { DayForecast, Settings, WeatherSnapshot } from "./types";

const freshMs = 3 * 60 * 60 * 1000;

type ForecastBody = {
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
  };
};

export async function geocode(name: string) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", name);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "zh");
  url.searchParams.set("format", "json");
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) return null;
  const data = (await response.json()) as { results?: { latitude: number; longitude: number }[] };
  const hit = data.results?.[0];
  if (!hit) return null;
  return { latitude: hit.latitude, longitude: hit.longitude };
}

export async function loadWeather(settings: Settings) {
  const cached = await readWeatherCache();
  const cachedFresh = cached?.city === settings.city && Date.now() - Date.parse(cached.fetchedAt) < freshMs;
  if (cached && cachedFresh) return { snapshot: cached, stale: false };

  try {
    const snapshot = await fetchForecast(settings);
    await writeWeatherCache(snapshot);
    return { snapshot, stale: false };
  } catch (error) {
    if (cached?.city === settings.city) return { snapshot: cached, stale: true };
    throw error;
  }
}

async function fetchForecast(settings: Settings): Promise<WeatherSnapshot> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(settings.latitude));
  url.searchParams.set("longitude", String(settings.longitude));
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max");
  url.searchParams.set("timezone", "Asia/Shanghai");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("past_days", "2");
  url.searchParams.set("wind_speed_unit", "ms");
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("天气没有取到");
  const body = (await response.json()) as ForecastBody;
  const daily = body.daily;
  if (!daily?.time?.length) throw new Error("天气没有取到");
  const days: DayForecast[] = daily.time.map((date, index) => ({
    date,
    code: daily.weather_code[index] ?? 0,
    tempMax: daily.temperature_2m_max[index] ?? 0,
    tempMin: daily.temperature_2m_min[index] ?? 0,
    precipMm: daily.precipitation_sum[index] ?? 0,
    precipProb: daily.precipitation_probability_max[index] ?? 0,
    windMs: daily.wind_speed_10m_max[index] ?? 0,
  }));
  return { city: settings.city, fetchedAt: new Date().toISOString(), days };
}
