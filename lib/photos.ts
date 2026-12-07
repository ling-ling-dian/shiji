const files: Record<string, string> = {
  diaolan: "spider-plant",
  lvluo: "pothos",
  sanjiaomei: "bougainvillea",
  yueji: "rose",
  duorou: "succulent",
  yugang: "fish",
};

export function photoFile(speciesId: string) {
  return files[speciesId] ?? "pothos";
}
