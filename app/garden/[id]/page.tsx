import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/Banner";
import { CareCard } from "@/components/CareCard";
import { getSpecimen, listEventsFor } from "@/lib/db";
import { eventLabel, locationLabel, tightnessLabel } from "@/lib/labels";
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
  return (
    <main>
      <header className="page-head">
        <p className="kicker">
          <Link href="/garden">我的园</Link>
        </p>
        <h1>{specimen.nickname}</h1>
        <p>
          {specimen.species.name} · {locationLabel[specimen.location]} · 盆土{tightnessLabel[specimen.tightness]}
        </p>
        <p className="meta">入档 {specimen.createdOn}</p>
      </header>
      <Banner code={query.error} />
      {cards.length === 0 ? <section className="empty">这盆今天没有要处理的。</section> : cards.map((card) => <CareCard key={card.primary.action} card={card} back={`/garden/${id}`} />)}
      <section className="panel">
        <h2>最近的记录</h2>
        {history.length === 0 ? (
          <p className="hint">还没有记录。</p>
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
      </section>
      {query.confirm === "1" ? (
        <form className="panel" action="/api/specimens" method="post">
          <h2>移出我的园</h2>
          <p>「{specimen.nickname}」和它的记录会一起删掉。</p>
          <input type="hidden" name="intent" value="delete" />
          <input type="hidden" name="id" value={specimen.id} />
          <div className="actions">
            <button type="submit">确定移出</button>
            <Link className="button ghost" href={`/garden/${id}`}>
              留下
            </Link>
          </div>
        </form>
      ) : (
        <p className="hint">
          <Link href={`/garden/${id}?confirm=1`}>移出我的园</Link>
        </p>
      )}
    </main>
  );
}
