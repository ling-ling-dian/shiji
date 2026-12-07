import Link from "next/link";
import { Banner } from "@/components/Banner";
import { PlantPhoto } from "@/components/PlantPhoto";
import { listSpecies, listWishlist } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { difficultyLabel, lightLabel } from "@/lib/labels";
import { photoFile } from "@/lib/photos";
import type { Difficulty, LightLevel } from "@/lib/types";

export default async function GuidePage({ searchParams }: { searchParams: Promise<{ error?: string; light?: string; care?: string; pet?: string }> }) {
  const query = await searchParams;
  const account = await requireUser();
  const [species, wishes] = await Promise.all([listSpecies(), listWishlist(account.id)]);
  const light = isLight(query.light) ? query.light : "";
  const care = isCare(query.care) ? query.care : "";
  const pet = query.pet === "1";
  const visible = species.filter((item) => {
    if (light && item.lightLevel !== light) return false;
    if (care && item.difficulty !== care) return false;
    if (pet && !item.petSafe) return false;
    return true;
  });
  const wished = species.filter((item) => wishes.includes(item.id));
  return (
    <main>
      <header className="topbar">
        <p className="eyebrow">先认识它们</p>
      </header>
      <h1>
        图<span>鉴</span>
      </h1>
      <Banner code={query.error} />
      <nav className="pills" aria-label="筛选">
        <Filter href={href({ light: "", care, pet })} on={!light && !care && !pet}>
          全部
        </Filter>
        <Filter href={href({ light: light === "bright" ? "" : "bright", care, pet })} on={light === "bright"}>
          明亮
        </Filter>
        <Filter href={href({ light: light === "medium" ? "" : "medium", care, pet })} on={light === "medium"}>
          散射
        </Filter>
        <Filter href={href({ light: light === "shade" ? "" : "shade", care, pet })} on={light === "shade"}>
          偏阴
        </Filter>
        <Filter href={href({ light, care: care === "easy" ? "" : "easy", pet })} on={care === "easy"}>
          好养
        </Filter>
        <Filter href={href({ light, care, pet: !pet })} on={pet}>
          宠物安全
        </Filter>
      </nav>
      {wished.length > 0 ? (
        <>
          <div className="section-label">想养</div>
          {wished.map((item) => (
            <SpeciesRow key={`wish-${item.id}`} item={item} wished />
          ))}
        </>
      ) : null}
      <div className="section-label">可以养</div>
      {visible.map((item) => (
        <SpeciesRow key={item.id} item={item} wished={wishes.includes(item.id)} />
      ))}
    </main>
  );
}

function SpeciesRow({
  item,
  wished,
}: {
  item: { id: string; name: string; summary: string; lightLevel: LightLevel; difficulty: Difficulty; petSafe: boolean };
  wished: boolean;
}) {
  return (
    <article className="guide-row">
      <Link href={`/guide/${item.id}`}>
        <PlantPhoto name={photoFile(item.id)} />
      </Link>
      <span>
        <Link href={`/guide/${item.id}`}>
          <strong>{item.name}</strong>
        </Link>
        <span className="meta">
          {lightLabel[item.lightLevel]} · {difficultyLabel[item.difficulty]}
          {item.petSafe ? " · 宠物可放" : " · 宠物要留神"}
        </span>
        <span className="row-actions">
          <form action="/api/wishlist" method="post">
            <input type="hidden" name="speciesId" value={item.id} />
            <input type="hidden" name="intent" value={wished ? "remove" : "add"} />
            <button className="chip" type="submit">
              {wished ? "移出想养" : "想养"}
            </button>
          </form>
        </span>
      </span>
      <Link className="add-square" href={`/garden/new?species=${item.id}`} aria-label="添到园子">
        +
      </Link>
    </article>
  );
}

function Filter({ href, on, children }: { href: string; on: boolean; children: string }) {
  return (
    <Link className={on ? "on" : undefined} href={href}>
      {children}
    </Link>
  );
}

function href(input: { light: string; care: string; pet: boolean }) {
  const params = new URLSearchParams();
  if (input.light) params.set("light", input.light);
  if (input.care) params.set("care", input.care);
  if (input.pet) params.set("pet", "1");
  const text = params.toString();
  return text ? `/guide?${text}` : "/guide";
}

function isLight(value?: string): value is LightLevel {
  return value === "bright" || value === "medium" || value === "shade";
}

function isCare(value?: string): value is Difficulty {
  return value === "easy" || value === "medium" || value === "fussy";
}
