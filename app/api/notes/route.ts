import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { addNote, getSpecimen } from "@/lib/db";
import { saveUpload } from "@/lib/files";

export async function POST(request: Request) {
  const account = await requireUser();
  const form = await request.formData();
  const specimenId = String(form.get("specimenId") || "");
  const body = String(form.get("body") || "").trim();
  const back = `/garden/${specimenId}`;
  if (!body || [...body].length > 300) redirect(`${back}?error=note`);
  const file = form.get("photo");
  let photo: string | null = null;
  if (file instanceof File && file.size > 0) {
    photo = await saveUpload(file, crypto.randomUUID());
    if (!photo) redirect(`${back}?error=photo`);
  }
  let saved = false;
  try {
    const specimen = await getSpecimen(specimenId, account.id);
    if (specimen) {
      await addNote(specimenId, body, photo);
      saved = true;
    }
  } catch {
    saved = false;
  }
  redirect(saved ? back : `${back}?error=save`);
}
