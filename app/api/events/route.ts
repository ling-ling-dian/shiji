import { redirect } from "next/navigation";
import { addEvent, getSpecimen } from "@/lib/db";
import { safeBack } from "@/lib/labels";
import { careActions, isCareAction } from "@/lib/types";

export async function POST(request: Request) {
  const form = await request.formData();
  const back = safeBack(String(form.get("back") || "/"));
  const specimenId = String(form.get("specimenId") || "");
  const action = String(form.get("action") || "");
  const subject = String(form.get("subject") || "");
  const subjectOk = careActions.some((item) => item === subject && item !== "snooze");
  if (!isCareAction(action) || (action === "snooze" && !subjectOk)) redirect(`${back}?error=form`);

  let saved = false;
  try {
    const specimen = await getSpecimen(specimenId);
    if (specimen) {
      await addEvent(specimenId, action, subject);
      saved = true;
    }
  } catch {
    saved = false;
  }
  redirect(saved ? back : `${back}?error=save`);
}
