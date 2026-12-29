import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function Section({ id, title, description, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-border scroll-mt-16 border-t py-[72px]"
    >
      <h2
        id={`${id}-title`}
        className="font-display text-[26px] leading-tight font-semibold tracking-tight"
      >
        {title}
      </h2>
      <p className="text-body-lg text-muted-foreground mt-2 mb-8 max-w-prose">{description}</p>
      {children}
    </section>
  );
}
