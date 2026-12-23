import type { Story } from "@ladle/react";
import { useState } from "react";

export default { title: "Foundations / Motion" };

const DURATIONS = [
  { token: "duration-fast", value: "120ms" },
  { token: "duration-base", value: "200ms" },
  { token: "duration-slow", value: "360ms" },
];

const EASINGS = [
  { token: "ease-out-soft", value: "cubic-bezier(0.22, 1, 0.36, 1)" },
  { token: "ease-snap", value: "cubic-bezier(0.85, 0, 0.15, 1)" },
];

export const Tokens: Story = () => {
  const [tick, setTick] = useState(0);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 [overflow-wrap:anywhere]">
      <header className="grid gap-1">
        <p className="text-label-caps text-primary font-mono tracking-wider uppercase">
          foundations / motion
        </p>
        <h1 className="font-display text-display-md tracking-tight">Motion tokens</h1>
        <p className="text-body-md text-muted-foreground">
          Click anywhere on a card to replay the animation. Stagger of 60ms used for cards in chat
          threads & timelines.
        </p>
      </header>

      <section className="grid gap-3">
        <h2 className="font-display text-title-lg">Durations</h2>
        <div className="grid gap-3">
          {DURATIONS.map((d) => (
            <button
              key={d.token}
              type="button"
              onClick={() => setTick((t) => t + 1)}
              className="bg-card hover:bg-muted/40 grid grid-cols-[180px_80px_1fr] items-center gap-6 rounded-xl border px-5 py-3 text-left"
            >
              <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
                --{d.token}
              </code>
              <span className="text-body-sm text-muted-foreground font-mono">{d.value}</span>
              <span
                key={`${d.token}-${tick}`}
                className={`bg-primary h-3 origin-left animate-[scaleX_0.36s_var(--ease-out-soft)] rounded-full ${d.token}`}
                style={{ animationDuration: d.value, transform: "scaleX(1)" }}
              />
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-title-lg">Easings</h2>
        <div className="grid grid-cols-2 gap-4">
          {EASINGS.map((e) => (
            <button
              key={e.token}
              type="button"
              onClick={() => setTick((t) => t + 1)}
              className="bg-card hover:bg-muted/40 grid gap-3 rounded-xl border p-5 text-left"
            >
              <div className="flex items-center justify-between">
                <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
                  --{e.token}
                </code>
                <span className="text-label text-muted-foreground font-mono">click to replay</span>
              </div>
              <span className="text-body-sm text-muted-foreground font-mono">{e.value}</span>
              <span
                key={`${e.token}-${tick}`}
                className="bg-primary h-3 w-full origin-left rounded-full"
                style={{
                  animation: `slideRight 600ms var(--${e.token}) forwards`,
                }}
              />
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-title-lg">Built-in keyframes</h2>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setTick((t) => t + 1)}
            className="bg-card hover:bg-muted/40 rounded-xl border p-5 text-left"
          >
            <code className="text-label-caps text-muted-foreground mb-2 block font-mono tracking-wider uppercase">
              animate-fade-in-up
            </code>
            <span
              key={`fade-${tick}`}
              className="animate-fade-in-up border-primary/40 bg-primary/10 text-body-sm block rounded-md border px-3 py-2"
            >
              Card entrance, used in lists & timelines.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTick((t) => t + 1)}
            className="bg-card hover:bg-muted/40 rounded-xl border p-5 text-left"
          >
            <code className="text-label-caps text-muted-foreground mb-2 block font-mono tracking-wider uppercase">
              animate-pulse-glow
            </code>
            <span className="animate-pulse-glow bg-success inline-flex size-3 rounded-full" />
            <span className="text-body-sm ml-3">Status indicator pulse (running, building).</span>
          </button>
        </div>
      </section>

      <style>{`
        @keyframes slideRight {
          from { transform: scaleX(0); transform-origin: left; }
          to { transform: scaleX(1); transform-origin: left; }
        }
      `}</style>
    </div>
  );
};
