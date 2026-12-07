import type { Card } from "@/lib/rules";

export function CareCard({ card, back }: { card: Card; back: string }) {
  return (
    <article className={`card ${card.tone}`}>
      <p className="kicker">{card.kicker}</p>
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
          variant="ghost"
        />
      </div>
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
  variant?: "ghost";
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
