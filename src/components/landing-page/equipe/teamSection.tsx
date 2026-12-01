import SectionHeader from "@/src/components/reusable/sectionHeader";
import TeamMemberCard from "./teamMemberCard";
import { teamMembers } from "./teamData";
import { aboutContainer, aboutSectionStart } from "../quem-somos/aboutLayout";

export default function TeamSection() {
  return (
    <section id="equipe" aria-labelledby="integrantes" className="scroll-mt-24 bg-surface">
      <div className={`${aboutContainer} ${aboutSectionStart} pb-12 md:pb-16 lg:pb-20`}>
        <SectionHeader
          id="integrantes"
          title="Nossa equipe"
          description="Acreditamos na força da colaboração para tornar a aprendizagem mais inclusiva, acessível e personalizada. Nosso compromisso é construir uma educação que respeite cada jeito de aprender."
          spacing={false}
          className="mx-auto mb-8 [&_h2]:mt-0"
        />

        <ul className="grid gap-4 md:grid-cols-2 md:gap-5">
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
