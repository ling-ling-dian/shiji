import Link from "next/link";
import { Banner } from "@/components/Banner";
import { CareCard } from "@/components/CareCard";
import { PlantPhoto } from "@/components/PlantPhoto";
import { weatherLabel } from "@/lib/labels";
import { photoFile } from "@/lib/photos";
import { loadToday } from "@/lib/today";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const weather = board.todayWeather;
  const photos = new Map(board.specimens.map((item) => [item.id, photoFile(item.species.id)]));
  const [first, ...rest] = board.cards;
  return (
    <main>
      <header className="topbar">
        <p className="eyebrow">莳记 · {board.settings.city}</p>
        <div className="weather-orb">
          <strong>{weather ? weatherLabel(weather.code) : "—"}</strong>
          {weather ? <span>{Math.round(weather.tempMin)}° / {Math.round(weather.tempMax)}°</span> : null}
        </div>
      </header>
      <h1>
        今天
        <br />
        <span>养点什么</span>
      </h1>
      <Banner code={error} />
      {board.specimens.length === 0 ? (
        <article className="feature">
          <div>
            <p className="kicker">还没有一盆</p>
            <h2>先把园子安顿好</h2>
            <p>阳台和室内会按不同的天气提醒。</p>
            <div className="actions">
              <Link className="button" href="/garden/new">
                添一盆
              </Link>
            </div>
          </div>
          <span className="feature-photo">
            <PlantPhoto name="pothos" />
          </span>
        </article>
      ) : first ? (
        <CareCard card={first} back="/" photo={photos.get(first.specimenId) ?? "pothos"} />
      ) : (
        <article className="feature">
          <div>
            <p className="kicker">今天</p>
            <h2>先歇着</h2>
            <p>按现在的间隔，都还没到点。</p>
          </div>
          <span className="feature-photo">
            <PlantPhoto name="pothos" />
          </span>
        </article>
      )}
      <Shortcuts />
      {rest.length > 0 ? (
        <>
          <div className="section-label">其余 {rest.length} 件</div>
          {rest.map((card) => (
            <CareCard key={`${card.specimenId}-${card.primary.action}`} card={card} back="/" photo={photos.get(card.specimenId) ?? "pothos"} layout="row" />
          ))}
        </>
      ) : null}
      <span className="updated">{board.weatherNote}</span>
    </main>
  );
}

function Shortcuts() {
  return (
    <nav className="shortcuts" aria-label="常用">
      <Link href="/guide">
        <span className="orb">
          <BookIcon />
        </span>
        图鉴
      </Link>
      <Link href="/garden">
        <span className="orb">
          <LeafIcon />
        </span>
        我的园
      </Link>
      <Link href="/season">
        <span className="orb">
          <SunIcon />
        </span>
        时令
      </Link>
      <Link href="/garden/new">
        <span className="orb">
          <PlusIcon />
        </span>
        添一盆
      </Link>
    </nav>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5V5.5Z" />
      <path d="M5 19.2A2.5 2.5 0 0 1 7.5 17H20" />
    </svg>
  );
}
function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19c8 0 14-8 14-14-6 0-14 6-14 14Z" />
      <path d="M8 16c2-3 4-5 8-7" />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
