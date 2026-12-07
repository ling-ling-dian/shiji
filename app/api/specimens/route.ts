import { redirect } from "next/navigation";
import { addSpecimen, deleteSpecimen, getSpecies } from "@/lib/db";
import { isLocation, isTightness } from "@/lib/types";

export async function POST(request: Request) {
  const form = await request.formData();
  const intent = String(form.get("intent") || "create");
  if (intent === "delete") {
    const id = String(form.get("id") || "");
    let removed = false;
    try {
      await deleteSpecimen(id);
      removed = true;
    } catch {
      removed = false;
    }
    redirect(removed ? "/garden" : "/garden?error=save");
  }

  const nickname = String(form.get("nickname") || "").trim();
  const speciesId = String(form.get("speciesId") || "");
  const locationValue = String(form.get("location") || "");
  const tightnessValue = String(form.get("tightness") || "");
  if (!nickname || [...nickname].length > 20) redirect("/garden/new?error=name");
  if (!isLocation(locationValue) || !isTightness(tightnessValue)) redirect("/garden/new?error=form");

  let created = false;
  try {
    const species = await getSpecies(speciesId);
    if (species) {
      await addSpecimen({
        speciesId,
        nickname,
        location: species.kind === "fish" ? "indoor" : locationValue,
        tightness: species.kind === "fish" ? "normal" : tightnessValue,
      });
      created = true;
    }
  } catch {
    created = false;
  }
  redirect(created ? "/garden" : "/garden/new?error=form");
}
