import { redirect } from "next/navigation";
import { addWish, getSpecies, removeWish } from "@/lib/db";

export async function POST(request: Request) {
  const form = await request.formData();
  const speciesId = String(form.get("speciesId") || "");
  const intent = String(form.get("intent") || "add");
  let saved = false;
  try {
    const species = await getSpecies(speciesId);
    if (species) {
      if (intent === "remove") await removeWish(speciesId);
      else await addWish(speciesId);
      saved = true;
    }
  } catch {
    saved = false;
  }
  redirect(saved ? "/guide" : "/guide?error=save");
}
