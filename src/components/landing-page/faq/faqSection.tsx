import { IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";
import SectionHeader from "@/src/components/reusable/sectionHeader";
import styles from "./faqSection.module.css";

export type FaqItem = {
  question: string;
  answer: ReactNode;
};

export default function FaqSection({
  items,
  twoColumns = false,
}: {
  items: readonly FaqItem[];
  twoColumns?: boolean;
}) {
  const midpoint = Math.ceil(items.length / 2);
  const columns = twoColumns ? [items.slice(0, midpoint), items.slice(midpoint)] : [items];

  return (
    <section
      id="perguntas-frequentes"
      aria-labelledby="faq-heading"
      className={`scroll-mt-24 bg-background ${twoColumns
        ? "pt-14 pb-4 md:pt-20 lg:pb-6"
        : "px-4 py-14 sm:px-6 md:py-20"}`}
    >
      <div className={`mx-auto ${twoColumns ? "w-full max-w-[100rem] px-4 sm:px-8 lg:px-12 min-[1921px]:max-w-[min(83.333vw,133.333rem)] min-[1921px]:px-[min(2.5vw,4rem)]" : "max-w-3xl"}`}>
        <SectionHeader
          id="faq-heading"
          title="Perguntas"
          highlight="frequentes"
          spacing={false}
          className="mx-auto mb-6 [&_h2]:mt-0 sm:mb-8"
        />
        <div className={`grid gap-3 ${twoColumns ? "lg:grid-cols-2 lg:items-start lg:gap-6" : ""}`}>
          {columns.map((column, index) => (
            <div key={index} className="min-w-0 space-y-3">
              {column.map(({ question, answer }) => (
                <details
                  key={question}
                  className={`${styles.item} group rounded-2xl border border-border bg-surface open:border-primary/40`}
                >
                  <summary className={`${styles.question} flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 text-start font-semibold leading-snug text-text-primary hover:bg-surface-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus sm:px-6`}>
                    <span className="min-w-0 wrap-break-word">{question}</span>
                    <IconChevronDown
                      size={20}
                      aria-hidden="true"
                      className="shrink-0 text-primary group-open:rotate-180 motion-safe:transition-transform"
                    />
                  </summary>
                  <p className="px-4 pt-1 pb-4 text-sm leading-relaxed text-text-secondary sm:px-6 sm:pb-5 sm:text-base [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
