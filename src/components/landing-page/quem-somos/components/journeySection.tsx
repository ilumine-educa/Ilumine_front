import SectionHeader from "@/src/components/reusable/sectionHeader";
import { pillars } from "../about.data";
import { aboutContainer, aboutSectionStart } from "../aboutLayout";

export default function JourneySection() {
  return (
    <section className="bg-background" aria-labelledby="historia">
      <div className={`${aboutContainer} ${aboutSectionStart} pb-7 md:pb-12 lg:pb-14`}>
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <SectionHeader
            id="historia"
            title="Nossa história"
            description="A Ilumine nasceu com um propósito: tornar a aprendizagem mais inclusiva, acessível e personalizada, reconhecendo o potencial de cada criança."
            spacing={false}
            className="[&_h2]:mt-0"
          />
        </div>

        <p className="mb-5 text-center text-sm leading-relaxed text-text-secondary sm:text-base">
          Nosso propósito se traduz em três princípios que orientam a experiência da Ilumine.
        </p>
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;

            return (
              <article
                key={pillar.number}
                  className="rounded-3xl border border-border bg-surface p-5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-bold text-primary/25">
                    {pillar.number}
                  </span>

                  <Icon size={34} stroke={1.5} className="text-primary" />
                </div>

                <h3 className="mt-4 text-2xl font-bold text-text-primary">
                  {pillar.title}
                </h3>

                <p className="mt-4 leading-relaxed text-text-secondary">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
