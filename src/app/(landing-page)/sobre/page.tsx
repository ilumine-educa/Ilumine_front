import Hero from "@/src/components/reusable/hero";

import TeamPhotoImage from "@/src/components/landing-page/equipe/teamPhotoImage";
import EssenceSection from "@/src/components/landing-page/quem-somos/components/essenceSection";
import PurposeSection from "@/src/components/landing-page/quem-somos/components/purposeSection";
import JourneySection from "@/src/components/landing-page/quem-somos/components/journeySection";
import CallToAction from "@/src/components/reusable/cta/callToAction";
import TeamSection from "@/src/components/landing-page/equipe/teamSection";
import { aboutContainer, aboutTwoColumns } from "@/src/components/landing-page/quem-somos/aboutLayout";

export default function AboutUsPage() {
  return (
    <>
      {/* HERO */}
      <Hero
        title="Quem somos"
        description={
          <>
            Acreditamos em uma educação que respeita cada jeito de aprender.
          </>
        }
        decorations={false}
        className="bg-background pt-28! pb-12! md:pt-36! md:pb-16!"
        contentClassName={`${aboutContainer} ${aboutTwoColumns} grid-cols-1 [&>div:last-child]:max-w-none`}
        visual={<TeamPhotoImage />}
      />

      {/* SEÇÕES */}
      <EssenceSection />
      <JourneySection />
      <PurposeSection />
      <TeamSection />

      {/* CTA */}
      <div className={`${aboutContainer} py-8 sm:py-10 lg:py-12`}>
        <CallToAction
          title="Cada criança tem seu jeito."
          highlight="E todo jeito merece espaço para evoluir."
          description="Conheça a Ilumine e descubra como
            podemos construir uma experiência
            de aprendizagem mais inclusiva."
          primaryAction={{
            label: "Conhecer a plataforma",
            href: "/#solucao",
          }}
          secondaryAction={{
            label: "Começar agora",
            href: "/auth/cadastro",
          }}
        />
      </div>
    </>
  );
}
