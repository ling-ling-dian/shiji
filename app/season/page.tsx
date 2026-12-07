import { Banner } from "@/components/Banner";
import { shiftISO, todayISO } from "@/lib/dates";
import { weatherLabel } from "@/lib/labels";
import { seasonGuide, weatherFacts } from "@/lib/rules";
import { loadToday } from "@/lib/today";

const weekMarks = ["日", "一", "二", "三", "四", "五", "六"];

export default async function SeasonPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const board = await loadToday();
  const guide = seasonGuide(board.month);
  const weather = board.todayWeather;
  const facts = weatherFacts(weather, board.yesterdayWeather);
  const week = weekOf(todayISO());
  return (
    <main className="almanac">
      <div className="account-line">
        账号 · {board.account.name}
        <form action="/api/session" method="post">
          <input type="hidden" name="intent" value="logout" />
          <button className="quiet" type="submit">
            退出
          </button>
        </form>
      </div>
      <Banner code={error} />
      <section className="pass">
        <div className="pass-map">
          <div>
            <strong>{board.settings.city}</strong>
            <span>{weather ? weatherLabel(weather.code) : "天气未到"}</span>
          </div>
          <div className="pass-arc" aria-hidden="true" />
          <div className="pass-end">
            <strong>{guide.title}</strong>
            <span>{weather ? `${Math.round(weather.tempMin)}° / ${Math.round(weather.tempMax)}°` : "—"}</span>
          </div>
        </div>
        <div className="pass-actions">
          <p className="pass-fact">{facts[0]}</p>
          <form action="/api/settings" method="post">
            <input type="hidden" name="intent" value="add" />
            <label className="sr" htmlFor="city">
              再加一个城市
            </label>
            <input id="city" name="city" maxLength={32} placeholder="杭州" required />
            <button type="submit">添加</button>
          </form>
        </div>
        <div className="city-picks">
          {board.cities.map((city) => (
            <form action="/api/settings" method="post" key={city.id}>
              <input type="hidden" name="intent" value="select" />
              <input type="hidden" name="id" value={city.id} />
              <button className={city.current ? "on" : undefined} type="submit">
                {city.name}
              </button>
            </form>
          ))}
        </div>
      </section>
      <div className="pass-chips">
        <span>{guide.title}</span>
        <span>{board.month}月</span>
        <span>{weather ? weatherLabel(weather.code) : "—"}</span>
      </div>
      <ol className="pass-week">
        {week.map((item) => (
          <li className={item.on ? "on" : undefined} key={item.iso}>
            <span>{item.mark}</span>
            <b>{item.day}</b>
          </li>
        ))}
      </ol>
      <h2 className="pass-count">这个{guide.title}</h2>
      {facts.length > 1 ? <p className="pass-more">{facts.slice(1).join(" · ")}</p> : null}
      <article className="ticket">
        <div className="ticket-rail">时令</div>
        <div className="ticket-body">
          {guide.notes.map((note) => (
            <div className="ticket-note" key={note.label}>
              <b>{note.label}</b>
              <span>{note.text}</span>
            </div>
          ))}
          <div className="ticket-foot">
            <div>
              <span>最低</span>
              <strong>{weather ? `${Math.round(weather.tempMin)}°` : "—"}</strong>
            </div>
            <div>
              <span>最高</span>
              <strong>{weather ? `${Math.round(weather.tempMax)}°` : "—"}</strong>
            </div>
            <div>
              <span>天</span>
              <strong>{weather ? weatherLabel(weather.code) : "—"}</strong>
            </div>
          </div>
        </div>
      </article>
      <p className="updated">{board.weatherNote}</p>
    </main>
  );
}

function weekOf(today: string) {
  const weekday = new Date(`${today}T12:00:00+08:00`).getUTCDay();
  const back = weekday === 0 ? 6 : weekday - 1;
  return Array.from({ length: 7 }, (_, index) => {
    const iso = shiftISO(today, index - back);
    const mark = new Date(`${iso}T12:00:00+08:00`).getUTCDay();
    return { iso, day: Number(iso.slice(8)), mark: weekMarks[mark], on: iso === today };
  });
}
