import type { Story } from "@ladle/react";
import {
  Boxes,
  Brush,
  CheckCircle2,
  Flame,
  GitBranch,
  Layers,
  Library,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { STATS as RAW_STATS } from "../.ladle/generated/welcome.stats.js";
import { scrollRegion } from "./lib/scroll-region.js";

export default { title: "Welcome" };

const pad = (n: number): string => (n < 10 ? `0${n}` : String(n));

// The numbers live in `.ladle/generated/welcome.stats.ts`, updated by hand.
const STATS = [
  { value: String(RAW_STATS.primitives), label: "Primitives" },
  { value: String(RAW_STATS.composites), label: "Composites" },
  { value: pad(RAW_STATS.screens), label: "Screens" },
  { value: pad(RAW_STATS.themes), label: "Themes" },
  { value: String(RAW_STATS.registryItems), label: "Registry items" },
  { value: String(RAW_STATS.tests), label: "Tests" },
];

const SECTIONS = [
  {
    icon: Palette,
    title: "Foundations",
    description: "Colors, typography, spacing, elevation, motion.",
    path: "?story=foundations-colors--palette",
    cta: "Open colors",
  },
  {
    icon: Brush,
    title: "Themes",
    description: "Switch between LoopScale, Classic Paper, Aurora Terminal.",
    path: "?story=themes-themeswitcher--all-themes",
    cta: "Try themes",
  },
  {
    icon: Library,
    title: "Primitives",
    description: "Atomic components — Button, Badge, Card, ChatMessage, AgentEvent…",
    path: "?story=primitives-foundations-button--variants",
    cta: "Explore primitives",
  },
  {
    icon: Layers,
    title: "Composites",
    description: "Assembled blocks — DeploymentRow, ProjectCard, AgentTimeline…",
    path: "?story=composites-paas-deploymentrow--list",
    cta: "Explore composites",
  },
  {
    icon: Boxes,
    title: "Screens",
    description: "Full loopzero compositions — Chat, Code, Infra workspaces…",
    path: "?story=screens-chat-home--default",
    cta: "View screens",
  },
];

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "AI-agent first",
    body: "Built for tools that orchestrate LLM agents — chat messages, tool calls, agent timelines, permission modals.",
  },
  {
    icon: ShieldCheck,
    title: "TS strict + Radix",
    body: "Type-safe, accessible by default. Composables wrap Radix primitives; nothing reinvents the wheel.",
  },
  {
    icon: GitBranch,
    title: "Shadcn registry",
    body: "Each component ships as a registry item. Consumers copy code via `npx shadcn add`, no opaque runtime.",
  },
  {
    icon: Flame,
    title: "LoopScale identity",
    body: "Ink and paper neutrals with lime as the one brand color. Hanken Grotesk and JetBrains Mono by default. Ten bundled themes, runtime-swappable.",
  },
];

export const Default: Story = () => (
  <div className="grid gap-12">
    {/* Hero */}
    <header className="bg-card bg-hero-glow relative grid gap-6 overflow-hidden rounded-3xl border px-10 py-12">
      <span className="text-label-caps text-primary font-mono tracking-wider uppercase">
        loopzero-ui · 0.0.0
      </span>
      <h1 className="font-display text-display-2xl tracking-tight text-balance">
        Forged for <span className="text-primary">AI agents</span>.
      </h1>
      <p className="text-body-lg text-muted-foreground max-w-2xl text-balance">
        Framework-agnostic React component library in the LoopScale brand: ink and paper neutrals,
        one lime accent, editorial typography, and a shadcn-compatible registry. Built to power{" "}
        <code className="text-primary font-mono">loopcode</code>,{" "}
        <code className="text-primary font-mono">loopzero-agents</code>, and any tool that needs to
        render an AI agent in production.
      </p>
      <dl className="mt-2 grid grid-cols-3 gap-6 md:grid-cols-6">
        {STATS.map((s) => (
          <div key={s.label} className="grid gap-0.5">
            <dt className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
              {s.label}
            </dt>
            <dd className="font-display text-display-md font-bold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </header>

    {/* Sections */}
    <section className="grid gap-4">
      <h2 className="font-display text-headline tracking-tight">Start exploring</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <a
              key={s.title}
              href={s.path}
              className="group bg-card duration-base ease-out-soft hover:border-primary/40 hover:shadow-glow flex flex-col gap-3 rounded-2xl border p-6 transition-shadow"
            >
              <span className="bg-primary/15 text-primary grid size-10 place-items-center rounded-lg">
                <Icon className="size-5" />
              </span>
              <div className="grid gap-1">
                <h3 className="font-display text-title-lg">{s.title}</h3>
                <p className="text-body-sm text-muted-foreground">{s.description}</p>
              </div>
              <span className="text-label-caps text-primary mt-auto inline-flex items-center gap-1.5 font-mono tracking-wider uppercase">
                {s.cta} →
              </span>
            </a>
          );
        })}
      </div>
    </section>

    {/* Highlights */}
    <section className="grid gap-4">
      <h2 className="font-display text-headline tracking-tight">What makes it tick</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {HIGHLIGHTS.map((h) => {
          const Icon = h.icon;
          return (
            <div
              key={h.title}
              className="bg-card grid grid-cols-[auto_1fr] items-start gap-4 rounded-2xl border p-5"
            >
              <span className="bg-accent text-accent-foreground grid size-10 place-items-center rounded-lg">
                <Icon className="size-5" />
              </span>
              <div className="grid gap-1">
                <h3 className="font-display text-title-md">{h.title}</h3>
                <p className="text-body-sm text-muted-foreground">{h.body}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>

    {/* Quickstart */}
    <section className="grid gap-3">
      <h2 className="font-display text-headline tracking-tight">Quickstart</h2>
      <pre
        {...scrollRegion("Quick start")}
        className="bg-card text-code-md overflow-x-auto rounded-2xl border p-5 font-mono"
      >
        {`pnpm add loopzero-ui

# in your app root
import { ThemeProvider, builtinThemes, Button } from "loopzero-ui";
import "loopzero-ui/tokens.css";
import "loopzero-ui/styles.css";

<ThemeProvider themes={builtinThemes}>
  <Button><Rocket /> Deploy</Button>
</ThemeProvider>`}
      </pre>
    </section>

    <footer className="border-border/40 flex items-center justify-between gap-4 border-t pt-6">
      <p className="text-body-sm text-muted-foreground flex items-center gap-2">
        <CheckCircle2 className="text-success size-3.5" /> All checks green · typecheck · lint ·{" "}
        {RAW_STATS.tests} tests
      </p>
      <p className="text-body-sm text-muted-foreground">
        <Rocket className="-mt-0.5 inline size-3.5" /> LoopScale · since 2026
      </p>
    </footer>
  </div>
);
