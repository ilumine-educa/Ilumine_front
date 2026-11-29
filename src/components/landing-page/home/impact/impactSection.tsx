import { impacts } from "./impact.data";
import SectionHeader from "../../../reusable/sectionHeader";
import InfoCard from "../../../reusable/card/infoCard";
import ImpactDecoration from "./components/ImpactDecoration";

export default function ImpactSection() {
  return (
    <section
      id="impacto"
      className="
        relative isolate overflow-hidden
        bg-surface px-4 py-20
        sm:px-6 md:py-28
        max-md:py-14 lg:px-12
      "
    >
      <ImpactDecoration />

      <div className="mx-auto max-w-7xl">
        {/* Cabeçalho */}
        <div className="mx-auto mb-8 max-w-3xl text-center md:mb-16">
          <SectionHeader
            className="max-md:mb-0 max-md:[&_h2]:mt-0 max-md:[&_p]:mt-4"
            title="Mais do que ensinar,"
            highlight="transformar a forma de aprender."
            description="Acreditamos que uma educação mais inclusiva começa
            quando reconhecemos que cada criança tem seu próprio
            jeito de aprender."
          />
        </div>

        {/* Cards de impacto */}
        <div className="grid grid-cols-1 gap-5 max-md:gap-4 md:grid-cols-4">
          {impacts.map((impact) => {
            const Icon = impact.icon;

            return (
              <InfoCard
                key={impact.number}
                variant="impact"
                number={impact.number}
                audience={impact.audience}
                icon={<Icon size={29} stroke={1.7} />}
                title={impact.title}
                description={impact.description}
                color={impact.color}
                decoration={impact.decoration}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
