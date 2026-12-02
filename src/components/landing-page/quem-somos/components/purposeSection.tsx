import { values, purposes } from "../about.data";
import SectionHeader from "@/src/components/reusable/sectionHeader";
import { aboutContainer, aboutSectionEnd } from "../aboutLayout";

export default function PurposeSection() {
  return (
    <section className="bg-background" aria-labelledby="proposito">
      <div className={`${aboutContainer} ${aboutSectionEnd} pt-7 md:pt-12 lg:pt-14`}>
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <SectionHeader
            id="proposito"
            title="Missão, visão e valores"
            description="Mais do que desenvolver tecnologia, queremos contribuir para uma educação que reconhece e valoriza cada criança."
            spacing={false}
            className="[&_h2]:mt-0"
          />
        </div>

        <div className="grid gap-4 md:gap-5">
          {/* Missão e visão */}
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {purposes.map((purpose) => {
              const Icon = purpose.icon;

              return (
                <article
                  key={purpose.title}
                  className={`
                    flex flex-col items-start
                    rounded-3xl p-5 sm:p-6
                    border border-border bg-surface text-text-primary
                    transition-all duration-300
                    hover:-translate-y-1 hover:shadow-lg
                  `}
                >
                  <Icon
                    size={32}
                    stroke={1.5}
                    className={
                      purpose.variant === "primary"
                        ? "text-primary"
                        : "text-secondary-ink"
                    }
                  />

                  <h3 className="mt-4 text-2xl font-bold">{purpose.title}</h3>

                  <p
                    className={` mt-3 max-w-lg text-sm leading-relaxed sm:text-base text-text-secondary`}
                  >
                    {purpose.description}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Valores */}
          <div
            className="
            grid grid-cols-1 gap-4
            md:gap-5 sm:grid-cols-2 lg:grid-cols-4
          "
          >
            {[values[0], values[2], values[1], values[3]].map((value) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  className="
                    flex flex-col items-start rounded-3xl
                    border border-border bg-surface
                    p-5 sm:p-6
                    transition-all duration-300
                    hover:-translate-y-1 hover:shadow-lg
                  "
                >
                  <div
                    className={`
                      flex h-12 w-12 items-center
                    justify-center rounded-2xl
                      ${value.color}
                    `}
                  >
                    <Icon size={26} stroke={1.7} />
                  </div>

                  <h3
                    className="
                    mt-4 text-lg font-bold text-text-primary
                  "
                  >
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
