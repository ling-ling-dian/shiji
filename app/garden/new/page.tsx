import Link from "next/link";
import { Banner } from "@/components/Banner";
import { listSpecies } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export default async function NewSpecimenPage({ searchParams }: { searchParams: Promise<{ error?: string; species?: string }> }) {
  const query = await searchParams;
  await requireUser();
  const species = await listSpecies();
  const selected = species.some((item) => item.id === query.species) ? query.species : species[0]?.id;
  return (
    <main>
      <Link className="back" href="/garden">
        返回我的园
      </Link>
      <h1>
        添<span>一盆</span>
      </h1>
      <p className="lead">名字给你自己看。房间用来一起记「都浇了」。</p>
      <Banner code={query.error} />
      <form className="panel" action="/api/specimens" method="post">
        <label htmlFor="nickname">昵称</label>
        <input id="nickname" name="nickname" maxLength={20} placeholder="阳台那盆" required />
        <label htmlFor="speciesId">它是</label>
        <select id="speciesId" name="speciesId" defaultValue={selected}>
          {species.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="room">房间</label>
        <input id="room" name="room" maxLength={12} placeholder="客厅" />
        <div className="field-row">
          <div>
            <label htmlFor="location">放在</label>
            <select id="location" name="location" defaultValue="indoor">
              <option value="indoor">室内</option>
              <option value="window">靠窗</option>
              <option value="balcony">阳台</option>
              <option value="outdoor">露天</option>
            </select>
          </div>
          <div>
            <label htmlFor="spotLight">这里的光</label>
            <select id="spotLight" name="spotLight" defaultValue="medium">
              <option value="bright">明亮</option>
              <option value="medium">散射</option>
              <option value="shade">偏阴</option>
            </select>
          </div>
        </div>
        <p className="hint">鱼缸按室内记。雨和风只改阳台、露天的植物。</p>
        <div className="field-row">
          <div>
            <label htmlFor="pot">盆有多大</label>
            <select id="pot" name="pot" defaultValue="medium">
              <option value="small">小盆</option>
              <option value="medium">中盆</option>
              <option value="large">大盆</option>
            </select>
          </div>
          <div>
            <label htmlFor="tightness">盆土</label>
            <select id="tightness" name="tightness" defaultValue="normal">
              <option value="normal">正常</option>
              <option value="dry_fast">干得快</option>
              <option value="dry_slow">干得慢</option>
            </select>
          </div>
        </div>
        <button className="button wide" type="submit">
          放进我的园
        </button>
      </form>
    </main>
  );
}
