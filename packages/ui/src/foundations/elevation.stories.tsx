import type { Story } from "@ladle/react";

export default { title: "Foundations / Elevation" };

const SHADOWS = [
  { token: "shadow-sm", note: "none by default. Cards rely on the 1px border" },
  { token: "shadow-md", note: "none by default. Popovers sit one background step up" },
  { token: "shadow-lg", note: "none by default. Drawers sit one background step up" },
  { token: "shadow-glow", note: "none by default. The brand uses no glows" },
  { token: "shadow-glow-strong", note: "none by default. Set it in a theme to opt in" },
];

export const Levels: Story = () => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-8 [overflow-wrap:anywhere]">
    <header className="grid gap-1">
      <p className="text-label-caps text-primary font-mono tracking-wider uppercase">
        foundations / elevation
      </p>
      <h1 className="font-display text-display-md tracking-tight">Elevation</h1>
      <p className="text-body-md text-muted-foreground">
        Surfaces are flat. Depth comes from two background steps (background, card) and a 1px
        border. The shadow tokens exist so a theme can set them, and are none by default.
      </p>
    </header>

    <section className="grid grid-cols-2 gap-6 md:grid-cols-3">
      {SHADOWS.map((s) => (
        <div
          key={s.token}
          className={`bg-card flex h-40 flex-col justify-end rounded-2xl border p-5 ${s.token}`}
        >
          <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
            {s.token}
          </code>
          <p className="text-body-sm text-foreground mt-1">{s.note}</p>
        </div>
      ))}
    </section>

    <section className="grid gap-3">
      <h2 className="font-display text-title-lg">Background textures</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="bg-card bg-dotted-brand flex h-32 items-end rounded-2xl border p-4">
          <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
            .bg-dotted-brand
          </code>
        </div>
        <div className="bg-card bg-dotted-brand-strong flex h-32 items-end rounded-2xl border p-4">
          <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
            .bg-dotted-brand-strong
          </code>
        </div>
        <div className="bg-card bg-hero-glow flex h-32 items-end rounded-2xl border p-4">
          <code className="text-label-caps text-muted-foreground font-mono tracking-wider uppercase">
            .bg-hero-glow
          </code>
        </div>
      </div>
    </section>
  </div>
);
