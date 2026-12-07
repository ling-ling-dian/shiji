import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/Banner";
import { CareCard } from "@/components/CareCard";
import { SpecimenPhoto } from "@/components/SpecimenPhoto";
import { Symptoms } from "@/components/Symptoms";
import { getSpecimen, listEventsFor, listNotes } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { difficultyLabel, eventLabel, lightLabel, locationLabel, potLabel, pourText, tightnessLabel } from "@/lib/labels";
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
  const account = await requireUser();
  const specimen = await getSpecimen(id, account.id);
  if (!specimen) notFound();
  const [board, history, notes] = await Promise.all([loadToday(), listEventsFor(id), listNotes(id)]);
  const cards = board.cards.filter((card) => card.specimenId === id);
  const plant = specimen.species.kind === "plant";
  return (
    <main className="bleed">
      <section className="detail-hero cover">
        <SpecimenPhoto specimen={specimen} />
        <Link className="circle-btn" href="/garden" aria-label="返回">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6 8 12l7 6" />
          </svg>
        </Link>
        <div className="hero-fade">
          <h1>{specimen.nickname}</h1>
          <p className="meta">
            {specimen.species.name} · {specimen.room || locationLabel[specimen.location]} · {lightLabel[specimen.spotLight]} · {difficultyLabel[specimen.species.difficulty]}
          </p>
          <div className="spec-grid">
            <div>
              <span>光</span>
              <strong>{lightLabel[specimen.species.lightLevel]}</strong>
            </div>
            <div>
              <span>温度</span>
              <strong>{specimen.species.tempNote.split("，")[0]}</strong>
            </div>
            <div>
              <span>盆</span>
              <strong>{plant ? potLabel[specimen.pot] : "鱼缸"}</strong>
            </div>
          </div>
        </div>
      </section>
      <section className="sheet">
        <Banner code={query.error} />
        <p className="lead">{pourText(specimen.pot, specimen.species.kind)}</p>
        {cards.length === 0 ? <p className="lead">今天这盆没有要处理的。</p> : cards.map((card) => <CareCard key={card.primary.action} card={card} back={`/garden/${id}`} photo={photoFile(specimen.species.id)} />)}
        <form className="panel" action="/api/photos" method="post" encType="multipart/form-data">
          <h2>自己的照片</h2>
          <p className="hint">{specimen.photo ? "换一张会盖掉你之前传的。种类图还在。" : "不传就用种类图。"}</p>
          <input type="hidden" name="specimenId" value={specimen.id} />
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
          <button className="button wide" type="submit">
            用这张图
          </button>
        </form>
        <form className="panel" action="/api/specimens" method="post">
          <h2>这盆放哪</h2>
          <input type="hidden" name="intent" value="update" />
          <input type="hidden" name="id" value={specimen.id} />
          <label htmlFor="room">房间</label>
          <input id="room" name="room" maxLength={12} defaultValue={specimen.room} placeholder="客厅" />
          <div className="field-row">
            <div>
              <label htmlFor="location">放在</label>
              <select id="location" name="location" defaultValue={specimen.location}>
                <option value="indoor">室内</option>
                <option value="window">靠窗</option>
                <option value="balcony">阳台</option>
                <option value="outdoor">露天</option>
              </select>
            </div>
            <div>
              <label htmlFor="spotLight">这里的光</label>
              <select id="spotLight" name="spotLight" defaultValue={specimen.spotLight}>
                <option value="bright">明亮</option>
                <option value="medium">散射</option>
                <option value="shade">偏阴</option>
              </select>
            </div>
          </div>
          {plant ? (
            <div className="field-row">
              <div>
                <label htmlFor="pot">盆</label>
                <select id="pot" name="pot" defaultValue={specimen.pot}>
                  <option value="small">小盆</option>
                  <option value="medium">中盆</option>
                  <option value="large">大盆</option>
                </select>
              </div>
              <div>
                <label htmlFor="tightness">盆土</label>
                <select id="tightness" name="tightness" defaultValue={specimen.tightness}>
                  <option value="normal">正常</option>
                  <option value="dry_fast">干得快</option>
                  <option value="dry_slow">干得慢</option>
                </select>
              </div>
            </div>
          ) : (
            <>
              <input type="hidden" name="pot" value="medium" />
              <input type="hidden" name="tightness" value="normal" />
            </>
          )}
          <button className="button wide" type="submit">
            保存
          </button>
          <p className="hint">
            现在是 {locationLabel[specimen.location]} · {potLabel[specimen.pot]} · 盆土 {tightnessLabel[specimen.tightness]}
          </p>
        </form>
        <Symptoms kind={specimen.species.kind} problem={specimen.species.problemNote} />
        <form className="panel" action="/api/notes" method="post" encType="multipart/form-data">
          <h2>日记</h2>
          <label htmlFor="body">今天看到</label>
          <input id="body" name="body" maxLength={300} placeholder="长了一片新叶" required />
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
          <input type="hidden" name="specimenId" value={specimen.id} />
          <button className="button wide" type="submit">
            记一笔
          </button>
        </form>
        {notes.length > 0 ? (
          <ul className="history">
            {notes.map((note) => (
              <li key={note.id}>
                <span>
                  {note.body}
                  {note.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="note-photo" src={`/file/${note.photo}`} alt="" />
                  ) : null}
                </span>
                <time dateTime={note.happenedOn}>{note.happenedOn}</time>
              </li>
            ))}
          </ul>
        ) : null}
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
