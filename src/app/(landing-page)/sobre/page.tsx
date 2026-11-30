import Hero from "@/src/components/reusable/hero";

import AboutHeroVisual from "@/src/components/landing-page/quem-somos/components/aboutHeroVisual";
import EssenceSection from "@/src/components/landing-page/quem-somos/components/essenceSection";
import PurposeSection from "@/src/components/landing-page/quem-somos/components/purposeSection";
import JourneySection from "@/src/components/landing-page/quem-somos/components/journeySection";
import CallToAction from "@/src/components/reusable/cta/callToAction";
import TeamSection from "@/src/components/landing-page/equipe/teamSection";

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
        visual={<div className="mx-auto max-w-sm" aria-hidden="true"><AboutHeroVisual /></div>}
      />

      {/* SEÇÕES */}
      <EssenceSection />
      <JourneySection />
      <PurposeSection />
      <TeamSection />

      {/* CTA */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 md:py-20 lg:px-12">
        <CallToAction
          title="Cada criança tem seu jeito."
          highlight="E todo jeito merece espaço para evoluir."
          description="Conheça o Ilumine e descubra como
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
