import Link from "next/link";
import { Banner } from "@/components/Banner";
import { listSpecies } from "@/lib/db";

export default async function NewSpecimenPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const species = await listSpecies();
  return (
    <main>
      <Link className="back" href="/garden">
        返回我的园
      </Link>
      <h1>
        添<span>一盆</span>
      </h1>
      <p className="lead">名字给你自己看。位置决定下雨要不要改计划。</p>
      <Banner code={error} />
      <form className="panel" action="/api/specimens" method="post">
        <label htmlFor="nickname">昵称</label>
        <input id="nickname" name="nickname" maxLength={20} placeholder="阳台那盆" required />
        <label htmlFor="speciesId">它是</label>
        <select id="speciesId" name="speciesId" defaultValue={species[0]?.id}>
          {species.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="location">放在</label>
        <select id="location" name="location" defaultValue="indoor">
          <option value="indoor">室内</option>
          <option value="window">靠窗</option>
          <option value="balcony">阳台</option>
          <option value="outdoor">露天</option>
        </select>
        <p className="hint">鱼缸按室内记。雨和风只改阳台、露天的植物。</p>
        <label htmlFor="tightness">盆土</label>
        <select id="tightness" name="tightness" defaultValue="normal">
          <option value="normal">正常</option>
          <option value="dry_fast">干得快</option>
          <option value="dry_slow">干得慢</option>
        </select>
        <button className="button wide" type="submit">
          放进我的园
        </button>
      </form>
    </main>
  );
}
