import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { addSpecimen, deleteSpecimen, getSpecies, updateSpecimen } from "@/lib/db";
import { isLightLevel, isLocation, isPot, isTightness } from "@/lib/types";

export async function POST(request: Request) {
  const account = await requireUser();
  const form = await request.formData();
  const intent = String(form.get("intent") || "create");
  if (intent === "delete") {
    const id = String(form.get("id") || "");
    let removed = false;
    try {
      await deleteSpecimen(id, account.id);
      removed = true;
    } catch {
      removed = false;
    }
    redirect(removed ? "/garden" : "/garden?error=save");
  }

  const locationValue = String(form.get("location") || "");
  const tightnessValue = String(form.get("tightness") || "");
  const potValue = String(form.get("pot") || "medium");
  const lightValue = String(form.get("spotLight") || "medium");
  const room = String(form.get("room") || "").trim().slice(0, 12);
  if (!isLocation(locationValue) || !isTightness(tightnessValue) || !isPot(potValue) || !isLightLevel(lightValue)) {
    redirect(intent === "update" ? `/garden/${String(form.get("id") || "")}?error=form` : "/garden/new?error=form");
  }

  if (intent === "update") {
    const id = String(form.get("id") || "");
    let saved = false;
    try {
      await updateSpecimen({ id, location: locationValue, tightness: tightnessValue, pot: potValue, spotLight: lightValue, room, accountId: account.id });
      saved = true;
    } catch {
      saved = false;
    }
    redirect(saved ? `/garden/${id}` : `/garden/${id}?error=save`);
  }

  const nickname = String(form.get("nickname") || "").trim();
  const speciesId = String(form.get("speciesId") || "");
  if (!nickname || [...nickname].length > 20) redirect("/garden/new?error=name");

  let created = false;
  try {
    const species = await getSpecies(speciesId);
    if (species) {
      await addSpecimen({
        speciesId,
        nickname,
        location: species.kind === "fish" ? "indoor" : locationValue,
        tightness: species.kind === "fish" ? "normal" : tightnessValue,
        pot: species.kind === "fish" ? "medium" : potValue,
        spotLight: lightValue,
        room,
        accountId: account.id,
      });
      created = true;
    }
  } catch {
    created = false;
  }
  redirect(created ? "/garden" : "/garden/new?error=form");
}
