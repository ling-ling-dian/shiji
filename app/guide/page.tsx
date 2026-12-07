import Link from "next/link";
import { PlantPhoto } from "@/components/PlantPhoto";
import { listSpecies } from "@/lib/db";
import { photoFile } from "@/lib/photos";

export default async function GuidePage() {
  const species = await listSpecies();
  return (
    <main>
      <header className="topbar">
        <p className="eyebrow">先认识它们</p>
      </header>
      <h1>
        图<span>鉴</span>
      </h1>
      <p className="lead">数字用来排提醒，不是诊断。</p>
      {species.map((item) => (
        <Link className="guide-row" key={item.id} href={`/guide/${item.id}`}>
          <PlantPhoto name={photoFile(item.id)} />
          <span>
            <strong>{item.name}</strong>
            <span className="meta">{item.summary}</span>
          </span>
        </Link>
      ))}
    </main>
  );
}
