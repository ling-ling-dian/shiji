import { Banner } from "@/components/Banner";
import { seasonGuide } from "@/lib/rules";
import { loadToday } from "@/lib/today";

export default async function SeasonPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const guide = seasonGuide(board.month);
  return (
    <main>
      <header className="page-head">
        <h1>{guide.title}</h1>
        <p>时令改间隔。风雨只改阳台和露天。</p>
      </header>
      <Banner code={error} />
      <section className="panel">
        {guide.lines.map((line) => (
          <p key={line} className="hint">
            {line}
          </p>
        ))}
      </section>
      <section className="panel">
        <h2>今天为什么这样排</h2>
        {board.explanations.map((line) => (
          <p key={line} className="hint">
            {line}
          </p>
        ))}
        <p className="updated">{board.weatherNote}</p>
      </section>
      <form className="panel" action="/api/settings" method="post">
        <h2>城市</h2>
        <p className="hint">现在是 {board.settings.city}。天气按这个地方取。</p>
        <label htmlFor="city">换成</label>
        <input id="city" name="city" defaultValue={board.settings.city} maxLength={32} required />
        <div className="actions">
          <button type="submit">保存城市</button>
        </div>
      </form>
    </main>
  );
}
