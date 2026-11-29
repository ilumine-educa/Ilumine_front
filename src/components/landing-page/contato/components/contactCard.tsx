import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";

import type { ContactOption } from "../contact.types";

type ContactCardProps = {
  option: ContactOption;
};

export default function ContactCard({ option }: ContactCardProps) {
  const Icon = option.icon;

  return (
    <article
      className="
        flex flex-col rounded-3xl
        border border-border bg-surface p-5
        transition-all duration-300
        hover:-translate-y-1
        hover:border-primary/30
        hover:shadow-xl sm:p-6 xl:p-8
      "
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 self-center text-2xl font-bold leading-tight text-text-primary">
          {option.title}
        </h3>
        <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-text-secondary">
          <Icon size={21} stroke={1.5} />
        </span>
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-text-secondary">
        {option.description}
      </p>

      <Link
        href={option.href}
        className="
          mt-4 inline-flex min-h-11 self-start items-center rounded-md
          gap-2 text-sm font-bold
          text-primary transition-all
          hover:gap-3
          focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary
        "
      >
        {option.action}
        <IconArrowUpRight size={18} aria-hidden="true" />
      </Link>
    </article>
  );
}
