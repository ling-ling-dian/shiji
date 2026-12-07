import Link from "next/link";
import type { Card } from "@/lib/rules";
import { PlantPhoto } from "./PlantPhoto";

const toneLabel = {
  urgent: "先处理",
  weather: "看天气",
  normal: "到点了",
};

export function CareCard({ card, back, photo }: { card: Card; back: string; photo: string }) {
  return (
    <article className={`task ${card.tone}`}>
      <div>
        <p className="kicker">
          <span className={`tag ${card.tone}`}>{toneLabel[card.tone]}</span>
          {card.kicker}
        </p>
        <h2>{card.title}</h2>
        <p>{card.detail}</p>
        <div className="actions">
          <ActionForm specimenId={card.specimenId} action={card.primary.action} label={card.primary.label} back={back} />
          <ActionForm
            specimenId={card.specimenId}
            action={card.secondary.action}
            label={card.secondary.label}
            subject={card.secondary.subject}
            back={back}
            variant="quiet"
          />
        </div>
      </div>
      <Link href={`/garden/${card.specimenId}`} className="task-photo" aria-label="打开这盆">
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
  variant,
}: {
  specimenId: string;
  action: string;
  label: string;
  back: string;
  subject?: string;
  variant?: "quiet";
}) {
  return (
    <form action="/api/events" method="post">
      <input type="hidden" name="specimenId" value={specimenId} />
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="subject" value={subject ?? ""} />
      <input type="hidden" name="back" value={back} />
      <button className={variant} type="submit">
        {label}
      </button>
    </form>
  );
}
