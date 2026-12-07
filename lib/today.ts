import { formatClock, shiftISO, shanghaiHour, shanghaiMonth, todayISO } from "./dates";
import { requireUser } from "./auth";
import { getSettings, listCities, listEvents, listSpecimens } from "./db";
import { buildCards, explainWeather, type Card } from "./rules";
import type { Account, CareEvent, City, DayForecast, Settings, Specimen } from "./types";
import { loadWeather } from "./weather";

export type TodayBoard = {
  account: Account;
  cities: City[];
  settings: Settings;
  specimens: Specimen[];
  events: CareEvent[];
  cards: Card[];
  todayWeather: DayForecast | null;
  yesterdayWeather: DayForecast | null;
  weatherNote: string;
  month: number;
  explanations: string[];
};

export async function loadToday(): Promise<TodayBoard> {
  const account = await requireUser();
  const [cities, settings, specimens, events] = await Promise.all([
    listCities(account.id),
    getSettings(account.id),
    listSpecimens(account.id),
    listEvents(account.id),
  ]);
  const now = new Date();
  const today = todayISO(now);
  const month = shanghaiMonth(now);
  const hour = shanghaiHour(now);
  let todayWeather: DayForecast | null = null;
  let yesterdayWeather: DayForecast | null = null;
  let weatherNote = "天气暂时没取到，今天先不根据风雨改计划。";

  try {
    const weather = await loadWeather(settings);
    todayWeather = weather.snapshot.days.find((day) => day.date === today) ?? null;
    yesterdayWeather = weather.snapshot.days.find((day) => day.date === shiftISO(today, -1)) ?? null;
    const clock = formatClock(weather.snapshot.fetchedAt);
    weatherNote = weather.stale ? `天气是 ${clock} 的记录，刚才没能刷新。` : `更新于 ${clock}`;
  } catch {
    todayWeather = null;
  }

  return {
    account,
    cities,
    settings,
    specimens,
    events,
    cards: buildCards({ today, month, hour, specimens, events, todayWeather, yesterdayWeather }),
    todayWeather,
    yesterdayWeather,
    weatherNote,
    month,
    explanations: explainWeather(todayWeather, yesterdayWeather, month),
  };
}
