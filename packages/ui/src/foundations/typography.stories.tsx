import type { Story } from "@ladle/react";
import { scrollRegion } from "../lib/scroll-region.js";

export default { title: "Foundations / Typography" };

const SCALE = [
  { name: "display-2xl", class: "text-display-2xl", sample: "Display 2xl" },
  { name: "display-xl", class: "text-display-xl", sample: "Display xl" },
  { name: "display-lg", class: "text-display-lg", sample: "Display lg" },
  { name: "display-md", class: "text-display-md", sample: "Display md" },
  { name: "headline", class: "text-headline", sample: "Headline" },
  { name: "title-lg", class: "text-title-lg", sample: "Title lg" },
  { name: "title-md", class: "text-title-md", sample: "Title md" },
  { name: "body-lg", class: "text-body-lg", sample: "Body lg — workhorse" },
  { name: "body-md", class: "text-body-md", sample: "Body md — default" },
  { name: "body-sm", class: "text-body-sm", sample: "Body sm — metadata" },
  { name: "label", class: "text-label", sample: "Label" },
  { name: "label-caps", class: "text-label-caps uppercase", sample: "Label caps" },
];

export const Scale: Story = () => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-8 [overflow-wrap:anywhere]">
    <header className="grid gap-1">
      <p className="text-label-caps text-primary font-mono tracking-wider uppercase">
        foundations / typography
      </p>
      <h1 className="font-display text-display-md tracking-tight">Typographic scale</h1>
      <p className="text-body-md text-muted-foreground">
        Sizes / weights / line-heights configured in{" "}
        <code className="font-mono">tailwind.config.ts</code>. Default font is{" "}
        <code className="text-primary font-mono">Hanken Grotesk</code>; swap themes to see{" "}
        <code className="font-mono">Inter</code>, etc.
      </p>
    </header>

    <section className="divide-border/40 bg-card grid divide-y rounded-2xl border">
      {SCALE.map((s) => (
        <div
          key={s.name}
          className="grid items-baseline gap-2 px-5 py-4 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6"
        >
          <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
            text-{s.name}
          </code>
          <p className={`min-w-0 [overflow-wrap:anywhere] ${s.class}`}>{s.sample}</p>
        </div>
      ))}
    </section>

    <section className="bg-card grid gap-3 rounded-2xl border p-6">
      <p className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
        font-mono, code-md and code-sm
      </p>
      <pre
        {...scrollRegion("Code sample")}
        className="bg-muted/40 text-code-md text-foreground overflow-x-auto rounded-lg p-4 font-mono"
      >
        {`$ loopzero deploy api web worker
✓ Build success (24s, 35.7k tokens)
✓ Deploy live → https://acme-api.getloopscale.com`}
      </pre>
    </section>
  </div>
);
