import Link from "next/link";
import { listSpecies } from "@/lib/db";

export default async function GuidePage() {
  const species = await listSpecies();
  return (
    <main>
      <header className="page-head">
        <h1>图鉴</h1>
        <p>每种一张固定的卡片。数字用来排提醒，不是诊断。</p>
      </header>
      <div className="list">
        {species.map((item) => (
          <Link className="row" key={item.id} href={`/guide/${item.id}`}>
            <strong>{item.name}</strong>
            <p className="meta">{item.summary}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
