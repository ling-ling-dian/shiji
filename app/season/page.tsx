import { Banner } from "@/components/Banner";
import { seasonGuide } from "@/lib/rules";
import { loadToday } from "@/lib/today";

export default async function SeasonPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const guide = seasonGuide(board.month);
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
      <p className="lead">季节改间隔。风雨只改阳台和露天。</p>
      <Banner code={error} />
      <ul className="chips">
        {guide.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
        {board.explanations.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="updated">{board.weatherNote}</p>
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
