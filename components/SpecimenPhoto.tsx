import { PlantPhoto } from "@/components/PlantPhoto";
import { photoFile } from "@/lib/photos";
import type { Specimen } from "@/lib/types";

export function SpecimenPhoto({ specimen, className = "" }: { specimen: Specimen; className?: string }) {
  if (specimen.photo) {
    return (
      // The file is one this garden uploaded. It lives in uploads/, not the shared species pictures.
      // eslint-disable-next-line @next/next/no-img-element
      <img className={className} src={`/file/${specimen.photo}`} alt="" />
    );
  }
  return <PlantPhoto className={className} name={photoFile(specimen.species.id)} />;
}
