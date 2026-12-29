import { cn } from "@kit/lib/cn.js";
import { CodeBlock } from "@kit/lib/markdown/code-block.js";
import { useTheme } from "@kit/themes/theme-provider.js";
import { Check } from "lucide-react";
import { THEMING_DOCS } from "./layout";
import { Section } from "./section";
import { LINK } from "./styles";
import { themeCode } from "./theme-code";

const SWATCHES = ["background", "card", "foreground", "primary"] as const;

export function ThemesSection() {
  const { theme: active, themes, setTheme, mode } = useTheme();
  return (
    <Section
      id="themes"
      title="Themes"
      description="Pick one and this whole page changes, screens included. Each theme has a light and a dark side."
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {themes.map((theme) => {
          const colors = theme[mode];
          const selected = theme.name === active.name;
          return (
            <button
              key={theme.name}
              type="button"
              aria-pressed={selected}
              onClick={() => setTheme(theme.name)}
              className={cn(
                "bg-card focus-visible:ring-ring focus-visible:ring-offset-background rounded-xl border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                selected ? "border-primary" : "border-border hover:bg-muted",
              )}
            >
              <span
                className="mb-4 flex overflow-hidden rounded-md"
                style={{ borderRadius: theme.radius?.md }}
                aria-hidden="true"
              >
                {SWATCHES.map((name) => (
                  <span key={name} className="h-10 flex-1" style={{ background: colors[name] }} />
                ))}
              </span>
              <span className="text-body-md flex items-center justify-between gap-2 font-medium">
                {theme.label}
                <Check
                  className={cn("text-primary size-4 shrink-0", !selected && "invisible")}
                  aria-hidden="true"
                />
              </span>
            </button>
          );
        })}
      </div>
      <h3 className="font-display text-title-md mt-10 mb-3">Use {active.label} in your app</h3>
      <CodeBlock language="tsx" code={themeCode(active)} className="my-0" />
      <p className="text-body-md text-muted-foreground mt-4">
        To let people switch between themes or to write your own, see{" "}
        <a href={THEMING_DOCS} className={LINK}>
          Theming
        </a>
        .
      </p>
    </Section>
  );
}
