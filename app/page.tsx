import Link from "next/link";
import { Banner } from "@/components/Banner";
import { SpecimenPhoto } from "@/components/SpecimenPhoto";
import { todayISO } from "@/lib/dates";
import { weatherLabel } from "@/lib/labels";
import { careProgress } from "@/lib/rules";
import { loadToday } from "@/lib/today";
import type { Location } from "@/lib/types";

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
        visible.map((item) => {
          const tasks = board.cards.filter((card) => card.specimenId === item.id);
          const first = tasks[0];
          return (
            <article className="mini" key={item.id}>
              <Link className="mini-photo" href={`/garden/${item.id}`} aria-label={item.nickname}>
                <SpecimenPhoto specimen={item} />
              </Link>
              <Link className="mini-copy" href={`/garden/${item.id}`}>
                <strong>{item.nickname}</strong>
                <span>{careProgress(item, board.events, board.month, today, heat && (item.location === "balcony" || item.location === "outdoor"))}</span>
                <span>{first ? first.title : item.room || item.species.name}</span>
              </Link>
              {first ? (
                <form action="/api/events" method="post">
                  <input type="hidden" name="specimenId" value={item.id} />
                  <input type="hidden" name="action" value={first.primary.action} />
                  <input type="hidden" name="back" value={spot ? `/?spot=${spot}` : "/"} />
                  <button className="compact" type="submit">
                    {first.primary.label}
                  </button>
                </form>
              ) : null}
            </article>
          );
        })
      )}
      <span className="updated">{board.weatherNote}</span>
    </main>
  );
}

function matchesSpot(location: Location, spot: "" | "in" | "out") {
  if (spot === "in") return location === "indoor" || location === "window";
  if (spot === "out") return location === "balcony" || location === "outdoor";
  return true;
}
