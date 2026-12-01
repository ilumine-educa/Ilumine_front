import Image from "next/image";
import { teamPhoto } from "./teamData";

export default function TeamPhotoImage() {
  return (
    <Image
      src={teamPhoto.src}
      alt={teamPhoto.alt}
      sizes="(min-width: 1280px) 570px, (min-width: 768px) 46vw, 95vw"
      className="h-auto w-full rounded-3xl border border-border"
    />
  );
}
