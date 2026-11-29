import Image from "next/image";
import SectionHeader from "@/src/components/reusable/sectionHeader";
import TeamMemberCard from "./teamMemberCard";
import { teamMembers, teamPhoto } from "./teamData";

export default function TeamSection() {
  return (
    <section id="equipe" aria-labelledby="integrantes" className="scroll-mt-24 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 md:py-20 lg:px-12">
        <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <SectionHeader
            id="integrantes"
            title="Nossa equipe"
            description="Acreditamos na força da colaboração para tornar a aprendizagem mais inclusiva, acessível e personalizada. Nosso compromisso é construir uma educação que respeite cada jeito de aprender."
            align="left"
            spacing={false}
            className="[&_h2]:mt-0"
          />
          <Image
            src={teamPhoto.src}
            alt={teamPhoto.alt}
            sizes="(min-width: 1280px) 570px, (min-width: 768px) 46vw, 95vw"
            className="h-auto w-full rounded-3xl border border-border"
          />
        </div>

        <ul className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5">
          {teamMembers.map((member) => (
            <li key={member.id} className="min-w-0">
              <TeamMemberCard member={member} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
