/**
 * LoopZero UI Tailwind preset (Tailwind 3).
 *
 * Single source of truth for the design system's utility-level tokens:
 *   - colors mapped to CSS variables (`oklab(from var(--x) l a b / <alpha>)`)
 *   - typescale (display / title / body / label / code tiers)
 *   - radii, shadows, motion timing & duration, keyframes
 *   - tailwindcss-animate plugin
 *
 * Consumed by:
 *   - `tailwind.config.ts` (this repo) via `presets: [loopZeroUIPreset]`
 *   - registry/r/tailwind-preset.json (shipped to consumers via shadcn CLI)
 *
 * Consumers integrate as:
 *
 *   import type { Config } from "tailwindcss";
 *   import { loopZeroUIPreset } from "./styles/tailwind-preset";
 *
 *   export default {
 *     darkMode: "class",
 *     content: ["./src/**\/*.{ts,tsx}"],
 *     presets: [loopZeroUIPreset],
 *   } satisfies Config;
 *
 * Note: `darkMode` and `content` are NOT in the preset — they are consumer
 * decisions. The preset only contains `theme.extend.*` and `plugins`.
 */

import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

// Post-T2.4 (ADR-0005): tokens are OKLCH. The previous `hsl(var(--x) / <alpha>)`
// pattern resolves to `hsl(oklch(...))` which is invalid CSS — utilities
// silently fall back to transparent. Relative-color syntax preserves
// Tailwind's `<alpha-value>` slot for opacity modifiers (e.g. `bg-primary/50`).
//
// OKLab and not OKLCH: Chromium treats the hue of a near-neutral color as powerless and resolves
// `h` to `none`, so `oklch(from #f4f3ef l c h)` painted the paper background as the pink #f6f2f3.
// OKLab has no hue to lose and round-trips every token.
const tokenColor = (token: string) => `oklab(from var(${token}) l a b / <alpha-value>)`;

export const loopZeroUIPreset: Partial<Config> = {
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        background: tokenColor("--background"),
        foreground: tokenColor("--foreground"),
        card: {
          DEFAULT: tokenColor("--card"),
          foreground: tokenColor("--card-foreground"),
        },
        popover: {
          DEFAULT: tokenColor("--popover"),
          foreground: tokenColor("--popover-foreground"),
        },
        primary: {
          DEFAULT: tokenColor("--primary"),
          deep: tokenColor("--primary-deep"),
          glow: tokenColor("--primary-glow"),
          foreground: tokenColor("--primary-foreground"),
        },
        action: {
          DEFAULT: tokenColor("--action"),
          foreground: tokenColor("--action-foreground"),
        },
        secondary: {
          DEFAULT: tokenColor("--secondary"),
          foreground: tokenColor("--secondary-foreground"),
        },
        accent: {
          DEFAULT: tokenColor("--accent"),
          deep: tokenColor("--accent-deep"),
          foreground: tokenColor("--accent-foreground"),
        },
        muted: {
          DEFAULT: tokenColor("--muted"),
          foreground: tokenColor("--muted-foreground"),
        },
        success: {
          DEFAULT: tokenColor("--success"),
          foreground: tokenColor("--success-foreground"),
        },
        warning: {
          DEFAULT: tokenColor("--warning"),
          foreground: tokenColor("--warning-foreground"),
        },
        destructive: {
          DEFAULT: tokenColor("--destructive"),
          foreground: tokenColor("--destructive-foreground"),
        },
        info: {
          DEFAULT: tokenColor("--info"),
          foreground: tokenColor("--info-foreground"),
        },
        // Status palette (online/offline/degraded/info) consumed by
        // StatusIndicator via `bg-status-*`. The `--status-*` tokens already
        // live in tokens.css; this block was missing from the v3 preset (only
        // the v4 `@theme` declared `--color-status-*`), so `bg-status-online`
        // resolved to nothing in the v3/Ladle build — transparent dots.
        status: {
          online: {
            DEFAULT: tokenColor("--status-online"),
            foreground: tokenColor("--status-online-foreground"),
          },
          offline: {
            DEFAULT: tokenColor("--status-offline"),
            foreground: tokenColor("--status-offline-foreground"),
          },
          degraded: {
            DEFAULT: tokenColor("--status-degraded"),
            foreground: tokenColor("--status-degraded-foreground"),
          },
          info: {
            DEFAULT: tokenColor("--status-info"),
            foreground: tokenColor("--status-info-foreground"),
          },
        },
        border: tokenColor("--border"),
        input: tokenColor("--input"),
        ring: tokenColor("--ring"),
      },
      fontFamily: {
        display: "var(--font-display)",
        sans: "var(--font-body)",
        mono: "var(--font-mono)",
      },
      /* Typescale, kept in step with the `@theme` typescale in tokens-v4.css.
       *
       * Three strict weights: 400 (body), 500 (UI), 600 (display/headings).
       * Tracking is tuned for Hanken Grotesk: tight on display, open on body.
       */
      fontSize: {
        // Display tier — aggressive compression, content-led headlines
        "display-2xl": ["64px", { lineHeight: "1", letterSpacing: "-0.03em", fontWeight: "600" }],
        "display-xl": ["48px", { lineHeight: "1.05", letterSpacing: "-0.03em", fontWeight: "600" }],
        "display-lg": ["40px", { lineHeight: "1.1", letterSpacing: "-0.025em", fontWeight: "600" }],
        "display-md": ["32px", { lineHeight: "1.2", letterSpacing: "-0.025em", fontWeight: "600" }],
        headline: ["28px", { lineHeight: "1.25", letterSpacing: "-0.02em", fontWeight: "600" }],
        // Title tier — section / card heads
        "title-lg": ["24px", { lineHeight: "1.33", letterSpacing: "-0.02em", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "1.375", letterSpacing: "-0.015em", fontWeight: "600" }],
        // Body tier — FAANG-density realignment 2026-05-22: body-md is the
        // industry-standard 14px (shadcn / Vercel / Linear / Stripe /
        // Mantine). The previous 15px was idiosyncratic. body-sm (14px label
        // weight) remains separate via its line-height / weight signature.
        "body-lg": ["18px", { lineHeight: "1.56", letterSpacing: "0", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "1.43", letterSpacing: "0", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "1.46", fontWeight: "400" }],
        // Label tier — used on buttons, nav, secondary actions
        label: ["13px", { lineHeight: "1.385", fontWeight: "500" }],
        "label-caps": ["12px", { lineHeight: "1.33", letterSpacing: "0.04em", fontWeight: "500" }],
        // Mono — code surfaces, technical labels
        "code-md": ["14px", { lineHeight: "1.5", fontWeight: "400" }],
        "code-sm": ["13px", { lineHeight: "1.54", fontWeight: "500" }],
      },
      borderRadius: {
        none: "var(--radius-none)",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        glow: "var(--shadow-glow)",
        "glow-strong": "var(--shadow-glow-strong)",
      },
      transitionTimingFunction: {
        "out-soft": "var(--ease-out-soft)",
        snap: "var(--ease-snap)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 0 0 color-mix(in oklch, var(--primary) 50%, transparent)" },
          "50%": { boxShadow: "0 0 0 8px transparent" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up var(--duration-base) var(--ease-out-soft) both",
        "pulse-glow": "pulse-glow 1.5s var(--ease-in-out) infinite",
      },
    },
  },
  plugins: [animate],
};
