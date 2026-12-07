import Link from "next/link";
import { Banner } from "@/components/Banner";
import { CareCard } from "@/components/CareCard";
import { weatherLabel } from "@/lib/labels";
import { loadToday } from "@/lib/today";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const weather = board.todayWeather;
  return (
    <main>
      <p className="brand">莳记</p>
      <header>
        <h1>{weather ? weatherLabel(weather.code) : "今日"}</h1>
        <p className="place">
          {board.settings.city}
          {weather ? ` · ${Math.round(weather.tempMin)}° / ${Math.round(weather.tempMax)}°` : ""}
        </p>
        <p className="updated">{board.weatherNote}</p>
      </header>
      <Banner code={error} />
      {board.specimens.length === 0 ? (
        <section className="empty">
          <h2>还没有植物或鱼</h2>
          <p>先去我的园，加一盆植物或一缸鱼。</p>
          <div className="actions">
            <Link className="button" href="/garden">
              去添加
            </Link>
          </div>
        </section>
      ) : board.cards.length === 0 ? (
        <section className="empty">
          <h2>今天没有要处理的</h2>
          <p>按现在的间隔，都还没到点。</p>
        </section>
      ) : (
        <>
          <p className="count">今天 {board.cards.length} 件</p>
          {board.cards.map((card) => (
            <CareCard key={`${card.specimenId}-${card.primary.action}`} card={card} back="/" />
          ))}
        </>
      )}
    </main>
  );
}
