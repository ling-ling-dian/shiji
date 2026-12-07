import Link from "next/link";
import { Banner } from "@/components/Banner";
import { SpecimenPhoto } from "@/components/SpecimenPhoto";
import { todayISO } from "@/lib/dates";
import { weatherLabel } from "@/lib/labels";
import { careProgress, type Card } from "@/lib/rules";
import { loadToday } from "@/lib/today";
import type { DayForecast, Location, Specimen } from "@/lib/types";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ error?: string; spot?: string }> }) {
  const query = await searchParams;
  const board = await loadToday();
  const spot = query.spot === "in" || query.spot === "out" ? query.spot : "";
  const weather = board.todayWeather;
  const heat = Boolean(weather && weather.tempMax >= 35);
  const today = todayISO();
  const visible = board.specimens.filter((item) => matchesSpot(item.location, spot));
  return (
    <main>
      <header className="topbar">
        <p className="eyebrow">莳记 · {board.settings.city}</p>
        <div className="weather-orb">
          <strong>{weather ? weatherLabel(weather.code) : "—"}</strong>
          {weather ? (
            <span>
              {Math.round(weather.tempMin)}° / {Math.round(weather.tempMax)}°
            </span>
          ) : null}
        </div>
      </header>
      <h1>
        今天
        <br />
        <span>养点什么</span>
      </h1>
      <Banner code={query.error} />
      <nav className="pills" aria-label="位置">
        <Link className={spot === "" ? "on" : undefined} href="/">
          全部
        </Link>
        <Link className={spot === "in" ? "on" : undefined} href="/?spot=in">
          室内
        </Link>
        <Link className={spot === "out" ? "on" : undefined} href="/?spot=out">
          阳台
        </Link>
      </nav>
      {board.specimens.length === 0 ? (
        <article className="feature">
          <div>
            <p className="kicker">还没有一盆</p>
            <h2>先把园子安顿好</h2>
            <div className="actions">
              <Link className="button" href="/garden/new">
                添一盆
              </Link>
            </div>
          </div>
        </article>
      ) : visible.length === 0 ? (
        <p className="lead">这边还没有。</p>
      ) : (
        <>
          <Hero item={ordered(visible, board.cards)[0]} board={board} today={today} heat={heat} spot={spot} weather={weather} />
          {ordered(visible, board.cards)
            .slice(1)
            .map((item) => (
              <Row key={item.id} item={item} board={board} today={today} heat={heat} spot={spot} />
            ))}
        </>
      )}
      <span className="updated">{board.weatherNote}</span>
    </main>
  );
}

function ordered(items: Specimen[], cards: Card[]) {
  return [...items].sort((a, b) => Number(cards.every((card) => card.specimenId !== a.id)) - Number(cards.every((card) => card.specimenId !== b.id)));
}

function Hero({
  item,
  board,
  today,
  heat,
  spot,
  weather,
}: {
  item: Specimen;
  board: Awaited<ReturnType<typeof loadToday>>;
  today: string;
  heat: boolean;
  spot: string;
  weather: DayForecast | null;
}) {
  const task = board.cards.find((card) => card.specimenId === item.id);
  const outdoor = item.location === "balcony" || item.location === "outdoor";
  return (
    <article className="hero-card">
      <div>
        <p className="kicker">{item.species.name}</p>
        <h2>{item.nickname}</h2>
        <p>{careProgress(item, board.events, board.month, today, heat && outdoor)}</p>
        <div className="stat-row">
          <span>{weather ? `${Math.round(weather.tempMax)}°` : "天气未到"}</span>
          <span>{task ? task.title : "今天没事"}</span>
        </div>
        {task ? <TaskForm specimenId={item.id} action={task.primary.action} label={task.primary.label} spot={spot} /> : null}
      </div>
      <Link className="hero-photo" href={`/garden/${item.id}`} aria-label={item.nickname}>
        <SpecimenPhoto specimen={item} />
      </Link>
    </article>
  );
}

function Row({
  item,
  board,
  today,
  heat,
  spot,
}: {
  item: Specimen;
  board: Awaited<ReturnType<typeof loadToday>>;
  today: string;
  heat: boolean;
  spot: string;
}) {
  const task = board.cards.find((card) => card.specimenId === item.id);
  const outdoor = item.location === "balcony" || item.location === "outdoor";
  return (
    <article className="mini">
      <Link className="mini-photo" href={`/garden/${item.id}`} aria-label={item.nickname}>
        <SpecimenPhoto specimen={item} />
      </Link>
      <Link className="mini-copy" href={`/garden/${item.id}`}>
        <strong>{item.nickname}</strong>
        <span>{careProgress(item, board.events, board.month, today, heat && outdoor)}</span>
      </Link>
      {task ? <TaskForm specimenId={item.id} action={task.primary.action} label={task.primary.label} spot={spot} compact /> : null}
    </article>
  );
}

function TaskForm({ specimenId, action, label, spot, compact }: { specimenId: string; action: string; label: string; spot: string; compact?: boolean }) {
  return (
    <form action="/api/events" method="post">
      <input type="hidden" name="specimenId" value={specimenId} />
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="back" value={spot ? `/?spot=${spot}` : "/"} />
      <button className={compact ? "compact" : undefined} type="submit">
        {label}
      </button>
    </form>
  );
}

function matchesSpot(location: Location, spot: "" | "in" | "out") {
  if (spot === "in") return location === "indoor" || location === "window";
  if (spot === "out") return location === "balcony" || location === "outdoor";
  return true;
}
