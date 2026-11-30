import type { ReactNode } from "react";

type InfoCardProps = {
  icon: ReactNode;
  title: string;
  description: string;
  audience?: string;
  variant?: "impact" | "benefit";
};

export default function InfoCard({
  icon,
  title,
  description,
  audience,
  variant = "benefit",
}: InfoCardProps) {
  const isImpact = variant === "impact";

  return (
    <article
      className={`
        group relative flex flex-col
        overflow-hidden rounded-3xl
        border border-border
        transition-all duration-300
        hover:-translate-y-2
        hover:border-primary/30
        hover:shadow-xl
        ${
          isImpact
            ? "isolate bg-background p-7 sm:p-8 max-md:min-h-0 max-md:p-6"
            : "bg-surface/95 p-6 shadow-sm backdrop-blur-sm sm:p-8 hover:-translate-y-1 hover:shadow-lg"
        }
      `}
    >
      {/* Cabeçalho */}
      <div
        className={`
          flex items-center
          ${isImpact ? "justify-between" : ""}
        `}
      >
        {isImpact && audience && (
          <span
            className="
              text-xs font-bold uppercase
              tracking-wider text-primary
            "
          >
            {audience}
          </span>
        )}

        <div
          className={`
            transition-transform duration-300
            group-hover:scale-110
            text-primary/10
            ${
              isImpact
                ? "absolute -right-25 -top-15 rotate-35"
                : "absolute -right-25 -top-15"
            }
          `}
        >
          {icon}
        </div>
      </div>

      {/* Conteúdo */}
      <div className="flex-1 pt-5">
        <h3
          className="
            text-text-primary
            mb-3 text-xl font-semibold
          "
        >
          {title}
        </h3>

        <p
          className="
            text-sm leading-relaxed
            text-text-secondary sm:text-base
          "
        >
          {description}
        </p>
      </div>

      {/* Detalhe inferior do benefício */}
      {!isImpact && (
        <div
          className="
            mt-7 h-1 w-10 rounded-full
            bg-primary-light
            transition-all duration-300
            group-hover:w-16
            group-hover:bg-primary
          "
        />
      )}
    </article>
  );
}
