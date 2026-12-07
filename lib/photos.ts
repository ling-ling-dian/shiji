import { readdirSync } from "node:fs";
import path from "node:path";

const files: Record<string, string> = {
  diaolan: "spider-plant",
  lvluo: "pothos",
  sanjiaomei: "bougainvillea",
  yueji: "rose",
  duorou: "succulent",
  yugang: "fish",
};

const extensions = ["png", "jpg", "jpeg", "webp"];

export function photoFile(speciesId: string) {
  const stem = files[speciesId] ?? "pothos";
  let names: string[] = [];
  try {
    names = readdirSync(path.join(process.cwd(), "assets"));
  } catch {
    return `${stem}.png`;
  }
  return extensions.map((ext) => `${stem}.${ext}`).find((name) => names.includes(name)) ?? `${stem}.png`;
}
