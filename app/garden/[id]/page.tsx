import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/Banner";
import { CareCard } from "@/components/CareCard";
import { PlantPhoto } from "@/components/PlantPhoto";
import { getSpecimen, listEventsFor } from "@/lib/db";
import { eventLabel, locationLabel, tightnessLabel } from "@/lib/labels";
import { photoFile } from "@/lib/photos";
import { loadToday } from "@/lib/today";

export default async function SpecimenPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; confirm?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const specimen = await getSpecimen(id);
  if (!specimen) notFound();
  const [board, history] = await Promise.all([loadToday(), listEventsFor(id)]);
  const cards = board.cards.filter((card) => card.specimenId === id);
  const photo = photoFile(specimen.species.id);
  return (
    <main className="bleed">
      <section className="detail-hero">
        <PlantPhoto name={photo} />
        <Link className="circle-btn" href="/garden" aria-label="返回">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6 8 12l7 6" />
          </svg>
        </Link>
      </section>
      <section className="sheet">
        <h1>{specimen.nickname}</h1>
        <p className="meta">
          {specimen.species.name} · {locationLabel[specimen.location]} · 盆土 {tightnessLabel[specimen.tightness]}
        </p>
        <Banner code={query.error} />
        {cards.length === 0 ? <p className="lead">今天这盆没有要处理的。</p> : cards.map((card) => <CareCard key={card.primary.action} card={card} back={`/garden/${id}`} photo={photo} />)}
        <div className="section-label">最近</div>
        {history.length === 0 ? (
          <p className="hint">还没有记录。入档于 {specimen.createdOn}。</p>
        ) : (
          <ul className="history">
            {history.map((event, index) => (
              <li key={`${event.happenedOn}-${event.action}-${index}`}>
                <span>{eventLabel(event.action, event.subject)}</span>
                <time dateTime={event.happenedOn}>{event.happenedOn}</time>
              </li>
            ))}
          </ul>
        )}
        {query.confirm === "1" ? (
          <form className="panel" action="/api/specimens" method="post">
            <h2>移出我的园</h2>
            <p className="hint">{specimen.nickname} 和它的记录会一起删掉。</p>
            <input type="hidden" name="intent" value="delete" />
            <input type="hidden" name="id" value={specimen.id} />
            <div className="actions">
              <button type="submit">确定移出</button>
              <Link className="quiet-link" href={`/garden/${id}`}>
                留下
              </Link>
            </div>
          </form>
        ) : (
          <p className="danger">
            <Link href={`/garden/${id}?confirm=1`}>移出我的园</Link>
          </p>
        )}
      </section>
    </main>
  );
}
