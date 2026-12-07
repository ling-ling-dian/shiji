import Link from "next/link";
import { Banner } from "@/components/Banner";
import { CareCard } from "@/components/CareCard";
import { shanghaiHour } from "@/lib/dates";
import { weatherLabel } from "@/lib/labels";
import { photoFile } from "@/lib/photos";
import { loadToday } from "@/lib/today";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const weather = board.todayWeather;
  const hour = shanghaiHour();
  const hello = hour < 11 ? "早上好" : hour < 18 ? "今天下午" : "晚上好";
  const photos = new Map(board.specimens.map((item) => [item.id, photoFile(item.species.id)]));
  return (
    <main>
      <p className="hello">{hello}，{board.settings.city}</p>
      <h1>
        今天
        <br />
        <span>养点什么</span>
      </h1>
      <div className="weather-chip">
        <strong>{weather ? weatherLabel(weather.code) : "天气还没到"}</strong>
        {weather ? <span>{Math.round(weather.tempMin)}° / {Math.round(weather.tempMax)}°</span> : null}
      </div>
      <span className="updated">{board.weatherNote}</span>
      <Banner code={error} />
      {board.specimens.length === 0 ? (
        <section className="calm">
          <h2>园子还是空的</h2>
          <p>先添一盆。阳台和室内会按不同的天气来提醒。</p>
          <div className="actions">
            <Link className="button" href="/garden/new">
              添一盆
            </Link>
          </div>
        </section>
      ) : board.cards.length === 0 ? (
        <section className="calm">
          <h2>今天先歇着</h2>
          <p>按现在的间隔，都还没到点。</p>
        </section>
      ) : (
        <>
          <p className="count">还有 {board.cards.length} 件</p>
          {board.cards.map((card) => (
            <CareCard key={`${card.specimenId}-${card.primary.action}`} card={card} back="/" photo={photos.get(card.specimenId) ?? "pothos"} />
          ))}
        </>
      )}
    </main>
  );
}
