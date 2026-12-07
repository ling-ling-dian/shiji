import Link from "next/link";
import { notFound } from "next/navigation";
import { PlantPhoto } from "@/components/PlantPhoto";
import { getSpecies } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { photoFile } from "@/lib/photos";

export default async function SpeciesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser();
  const species = await getSpecies(id);
  if (!species) notFound();
  const rows = [
    ["一句话", species.summary],
    ["光", species.lightNeed],
    ["水", species.waterNote],
    ["温度", species.tempNote],
    ["湿度", species.humidityNote],
    ["夏天", species.summerNote],
    ["冬天", species.winterNote],
    ["危险天气", species.hazardNote],
    ["宠物", species.toxicNote],
    ["出了问题先看", species.problemNote],
  ];
  return (
    <main className="bleed">
      <section className="detail-hero">
        <PlantPhoto name={photoFile(species.id)} />
        <Link className="circle-btn" href="/guide" aria-label="返回">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6 8 12l7 6" />
          </svg>
        </Link>
      </section>
      <section className="sheet fact">
        <h1>{species.name}</h1>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <p className="hint">这些是常见园艺区间，用来安排提醒，不能代替你看着盆土做的判断。</p>
      </section>
    </main>
  );
}
