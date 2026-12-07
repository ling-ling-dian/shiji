import Link from "next/link";
import { Banner } from "@/components/Banner";
import { PlantPhoto } from "@/components/PlantPhoto";
import { shanghaiMonth } from "@/lib/dates";
import { listSpecimens } from "@/lib/db";
import { locationLabel } from "@/lib/labels";
import { photoFile } from "@/lib/photos";
import { intervalFor } from "@/lib/rules";

export default async function GardenPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const specimens = await listSpecimens();
  const month = shanghaiMonth();
  return (
    <main>
      <p className="hello">我的园</p>
      <h1>
        这些
        <br />
        <span>住在家里</span>
      </h1>
      <p className="lead">点开一盆看记录。新的从下面中间的加号进去。</p>
      <Banner code={error} />
      {specimens.length === 0 ? (
        <section className="calm">
          <h2>还没有一盆</h2>
          <p>添上之后，今天该浇该喂会出现在今日。</p>
          <div className="actions">
            <Link className="button" href="/garden/new">
              添一盆
            </Link>
          </div>
        </section>
      ) : (
        specimens.map((item) => {
          const days = intervalFor(item, month, false);
          const rhythm = item.species.kind === "fish" ? `大约 ${days} 天喂一次` : `大约 ${days} 天浇一次`;
          return (
            <Link className="plant-row" key={item.id} href={`/garden/${item.id}`}>
              <PlantPhoto name={photoFile(item.species.id)} />
              <span>
                <strong>{item.nickname}</strong>
                <span className="meta">
                  {item.species.name} · {locationLabel[item.location]}
                </span>
                <span className="meta">{rhythm}</span>
              </span>
            </Link>
          );
        })
      )}
    </main>
  );
}
