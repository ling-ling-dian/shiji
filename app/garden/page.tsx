import Link from "next/link";
import { Banner } from "@/components/Banner";
import { PlantPhoto } from "@/components/PlantPhoto";
import { SpecimenPhoto } from "@/components/SpecimenPhoto";
import { shanghaiMonth } from "@/lib/dates";
import { listSpecimens } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { locationLabel } from "@/lib/labels";
import { intervalFor } from "@/lib/rules";

export default async function GardenPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const account = await requireUser();
  const specimens = await listSpecimens(account.id);
  const month = shanghaiMonth();
  return (
    <main>
      <header className="topbar">
        <p className="eyebrow">我的园</p>
        <Link className="eyebrow" href="/garden/new">
          添加
        </Link>
      </header>
      <Banner code={error} />
      {rooms(specimens).length > 0 ? (
        <div className="pills">
          {rooms(specimens).map((room) => (
            <form action="/api/events" method="post" key={room}>
              <input type="hidden" name="intent" value="room" />
              <input type="hidden" name="room" value={room} />
              <input type="hidden" name="back" value="/garden" />
              <button className="chip" type="submit">
                {room} 都浇了
              </button>
            </form>
          ))}
        </div>
      ) : null}
      {specimens.length === 0 ? (
        <article className="feature">
          <div>
            <h2>还没有一盆</h2>
            <p>添上之后，今天该浇该喂会出现在今日。</p>
            <div className="actions">
              <Link className="button" href="/garden/new">
                添一盆
              </Link>
            </div>
          </div>
          <span className="feature-photo">
            <PlantPhoto name="spider-plant" />
          </span>
        </article>
      ) : (
        <div className="garden-masonry">
          <div className="garden-title">
            <h1>
              家里
              <br />
              <span>{specimens.length} 个</span>
            </h1>
          </div>
          {specimens.map((item) => {
            const days = intervalFor(item, month, false);
            const rhythm = item.species.kind === "fish" ? `${days} 天一喂` : `${days} 天一浇`;
            return (
              <Link className="plant-card" key={item.id} href={`/garden/${item.id}`}>
                <SpecimenPhoto specimen={item} />
                <strong>{item.nickname}</strong>
                <span className="meta">
                  {item.species.name} · {item.room || locationLabel[item.location]}
                </span>
                <span className="meta">{rhythm}</span>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}

function rooms(specimens: { room: string; species: { kind: string } }[]) {
  return [...new Set(specimens.filter((item) => item.room && item.species.kind === "plant").map((item) => item.room))];
}
