import { Banner } from "@/components/Banner";
import { weatherLabel } from "@/lib/labels";
import { seasonGuide, weatherFacts } from "@/lib/rules";
import { loadToday } from "@/lib/today";

export default async function SeasonPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const guide = seasonGuide(board.month);
  const weather = board.todayWeather;
  const facts = weatherFacts(weather, board.yesterdayWeather);
  return (
    <main>
      <header className="topbar">
        <p className="eyebrow">时令</p>
        <p className="eyebrow">{board.settings.city}</p>
      </header>
      <h1>
        现在是
        <br />
        <span>{guide.title}</span>
      </h1>
      <Banner code={error} />
      <article className="feature season-now">
        <div>
          <p className="kicker">{weather ? weatherLabel(weather.code) : "天气还没到"}</p>
          <h2>{facts[0]}</h2>
          {facts.slice(1).map((fact) => (
            <p key={fact}>{fact}</p>
          ))}
          <span className="updated">{board.weatherNote}</span>
        </div>
        <div className="season-readout">
          <strong>{weather ? `${Math.round(weather.tempMax)}°` : "—"}</strong>
          <span>{weather ? `${Math.round(weather.tempMin)}° 最低` : ""}</span>
        </div>
      </article>
      <section className="panel season-board">
        {guide.notes.map((note) => (
          <div className="season-note" key={note.label}>
            <b>{note.label}</b>
            <span>{note.text}</span>
          </div>
        ))}
      </section>
      <form className="panel" action="/api/settings" method="post">
        <h2>城市</h2>
        <label htmlFor="city">换成</label>
        <input id="city" name="city" defaultValue={board.settings.city} maxLength={32} required />
        <button className="button wide" type="submit">
          保存城市
        </button>
      </form>
    </main>
  );
}
