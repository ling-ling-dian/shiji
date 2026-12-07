import Link from "next/link";
import { Banner } from "@/components/Banner";
import { SpecimenPhoto } from "@/components/SpecimenPhoto";
import { todayISO } from "@/lib/dates";
import { weatherLabel } from "@/lib/labels";
import { careProgress, type Card } from "@/lib/rules";
import { loadToday } from "@/lib/today";
import type { Location, Specimen } from "@/lib/types";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ error?: string; spot?: string }> }) {
  const query = await searchParams;
  const board = await loadToday();
  const spot = query.spot === "in" || query.spot === "out" ? query.spot : "";
  const weather = board.todayWeather;
  const heat = Boolean(weather && weather.tempMax >= 35);
  const today = todayISO();
  const visible = board.specimens.filter((item) => matchesSpot(item.location, spot));
  const [, month, day] = today.split("-");
  const weekday = new Intl.DateTimeFormat("zh-CN", { weekday: "long", timeZone: "Asia/Shanghai" }).format(new Date(`${today}T12:00:00+08:00`));
  return (
    <main className="day">
      <header className="day-open">
        <p className="day-when">
          {Number(month)}月{Number(day)}日 · {weekday} · {board.settings.city}
        </p>
        <h1>
          今天
          <br />
          <span>先看这一盆</span>
        </h1>
        <p className="day-sky">
          {weather ? `${weatherLabel(weather.code)} · ${Math.round(weather.tempMin)}° / ${Math.round(weather.tempMax)}°` : "天气还没到"}
        </p>
      </header>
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
          <Hero item={ordered(visible, board.cards)[0]} board={board} today={today} heat={heat} spot={spot} />
          {ordered(visible, board.cards).length > 1 ? (
            <section className="day-after">
              <p className="day-rest">其余</p>
              {ordered(visible, board.cards)
                .slice(1)
                .map((item) => (
                  <Row key={item.id} item={item} board={board} today={today} heat={heat} spot={spot} />
                ))}
            </section>
          ) : null}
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
    <article className="day-stage">
      <Link className="day-photo" href={`/garden/${item.id}`} aria-label={item.nickname}>
        <SpecimenPhoto specimen={item} />
      </Link>
      <div className="day-copy">
        <p className="kicker">{item.species.name}</p>
        <h2>{item.nickname}</h2>
        <p className="day-line">{task ? task.title : "今天这盆不用动手。"}</p>
        <p className="day-progress">{careProgress(item, board.events, board.month, today, heat && outdoor)}</p>
        {task ? <TaskForm specimenId={item.id} action={task.primary.action} label={task.primary.label} spot={spot} /> : null}
      </div>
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
    <article className="day-row">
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
