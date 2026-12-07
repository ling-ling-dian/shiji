import Link from "next/link";
import type { Card } from "@/lib/rules";
import { PlantPhoto } from "./PlantPhoto";

export function CareCard({ card, back, photo, layout = "feature" }: { card: Card; back: string; photo: string; layout?: "feature" | "row" }) {
  if (layout === "row") {
    return (
      <article className="mini">
        <Link href={`/garden/${card.specimenId}`} className="mini-photo" aria-label={card.kicker}>
          <PlantPhoto name={photo} />
        </Link>
        <Link href={`/garden/${card.specimenId}`} className="mini-copy">
          <strong>{card.kicker}</strong>
          <span>{card.title}</span>
        </Link>
        <ActionForm specimenId={card.specimenId} action={card.primary.action} label={card.primary.label} back={back} compact />
      </article>
    );
  }
  return (
    <article className="feature">
      <div>
        <p className="kicker">{card.kicker}</p>
        <h2>{card.title}</h2>
        <p>{card.detail}</p>
        <div className="actions">
          <ActionForm specimenId={card.specimenId} action={card.primary.action} label={card.primary.label} back={back} />
          <ActionForm specimenId={card.specimenId} action={card.secondary.action} label={card.secondary.label} subject={card.secondary.subject} back={back} quiet />
        </div>
      </div>
      <Link href={`/garden/${card.specimenId}`} className="feature-photo" aria-label="打开这盆">
        <PlantPhoto name={photo} />
      </Link>
    </article>
  );
}

function ActionForm({
  specimenId,
  action,
  label,
  back,
  subject,
  quiet,
  compact,
}: {
  specimenId: string;
  action: string;
  label: string;
  back: string;
  subject?: string;
  quiet?: boolean;
  compact?: boolean;
}) {
  return (
    <form action="/api/events" method="post">
      <input type="hidden" name="specimenId" value={specimenId} />
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="subject" value={subject ?? ""} />
      <input type="hidden" name="back" value={back} />
      <button className={quiet ? "quiet" : compact ? "compact" : undefined} type="submit">
        {label}
      </button>
    </form>
  );
}
