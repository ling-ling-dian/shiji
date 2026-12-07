import Link from "next/link";
import { Banner } from "@/components/Banner";
import { shanghaiMonth } from "@/lib/dates";
import { listSpecies, listSpecimens } from "@/lib/db";
import { locationLabel } from "@/lib/labels";
import { intervalFor } from "@/lib/rules";

export default async function GardenPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const [species, specimens] = await Promise.all([listSpecies(), listSpecimens()]);
  const month = shanghaiMonth();
  return (
    <main>
      <header className="page-head">
        <h1>我的园</h1>
        <p>一盆或一缸一张卡。位置决定天气会不会改今天的安排。</p>
      </header>
      <Banner code={error} />
      <form className="panel" action="/api/specimens" method="post">
        <h2>加一盆</h2>
        <label htmlFor="nickname">昵称</label>
        <input id="nickname" name="nickname" maxLength={20} placeholder="比如：阳台那盆" required />
        <label htmlFor="speciesId">物种</label>
        <select id="speciesId" name="speciesId" defaultValue={species[0]?.id}>
          {species.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="location">位置</label>
        <select id="location" name="location" defaultValue="indoor">
          <option value="indoor">室内</option>
          <option value="window">靠窗</option>
          <option value="balcony">阳台</option>
          <option value="outdoor">露天</option>
        </select>
        <p className="hint">鱼缸会按室内记。下雨和大风只改阳台、露天的植物。</p>
        <label htmlFor="tightness">盆土</label>
        <select id="tightness" name="tightness" defaultValue="normal">
          <option value="normal">正常</option>
          <option value="dry_fast">干得快</option>
          <option value="dry_slow">干得慢</option>
        </select>
        <div className="actions">
          <button type="submit">放进我的园</button>
        </div>
      </form>
      <div className="list">
        {specimens.map((item) => {
          const days = intervalFor(item, month, false);
          const rhythm = item.species.kind === "fish" ? `大约 ${days} 天喂一次` : `大约 ${days} 天浇一次`;
          return (
            <Link className="row" key={item.id} href={`/garden/${item.id}`}>
              <strong>{item.nickname}</strong>
              <p className="meta">
                {item.species.name} · {locationLabel[item.location]} · {rhythm}
              </p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
