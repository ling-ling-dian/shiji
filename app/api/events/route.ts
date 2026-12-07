import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { addEvent, getSpecimen, listSpecimens } from "@/lib/db";
import { safeBack } from "@/lib/labels";
import { careActions, isCareAction } from "@/lib/types";

export async function POST(request: Request) {
  const account = await requireUser();
  const form = await request.formData();
  const back = safeBack(String(form.get("back") || "/"));
  if (String(form.get("intent") || "") === "room") {
    const room = String(form.get("room") || "").trim();
    if (!room) redirect(`${back}?error=form`);
    try {
      const specimens = await listSpecimens(account.id);
      for (const item of specimens) {
        if (item.room === room && item.species.kind === "plant") await addEvent(item.id, "water", null);
      }
    } catch {
      redirect(`${back}?error=save`);
    }
    redirect(back);
  }
  const specimenId = String(form.get("specimenId") || "");
  const action = String(form.get("action") || "");
  const subject = String(form.get("subject") || "");
  const subjectOk = careActions.some((item) => item === subject && item !== "snooze");
  if (!isCareAction(action) || (action === "snooze" && !subjectOk)) redirect(`${back}?error=form`);

  let saved = false;
  try {
    const specimen = await getSpecimen(specimenId, account.id);
    if (specimen) {
      await addEvent(specimenId, action, subject);
      saved = true;
    }
  } catch {
    saved = false;
  }
  redirect(saved ? back : `${back}?error=save`);
}
