import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSpecimen, setSpecimenPhoto } from "@/lib/db";
import { saveUpload } from "@/lib/files";

export async function POST(request: Request) {
  const account = await requireUser();
  const form = await request.formData();
  const specimenId = String(form.get("specimenId") || "");
  const file = form.get("photo");
  const back = `/garden/${specimenId}`;
  if (!(file instanceof File) || file.size === 0) redirect(`${back}?error=photo`);
  let saved = false;
  try {
    const specimen = await getSpecimen(specimenId, account.id);
    const name = specimen ? await saveUpload(file, specimen.id) : null;
    if (name) {
      await setSpecimenPhoto(specimenId, name, account.id);
      saved = true;
    }
  } catch {
    saved = false;
  }
  redirect(saved ? back : `${back}?error=photo`);
}
