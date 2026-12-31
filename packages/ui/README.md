<div align="center">

<!-- Absolute raw.githubusercontent URL on purpose: this README IS the npm package
     README, and npmjs.com does not resolve repository-relative image paths. -->
<img src="https://raw.githubusercontent.com/getloopscale/loopzero-ui/main/assets/banner.svg" alt="loopzero-ui — React components for AI-agent surfaces" width="840" />

**`loopzero-ui`** · the **Build** (UI) auxiliary of the [LoopScale ecosystem](https://getloopscale.com)

# The UI your agent already needs.

A React component library built for AI-agent surfaces, coding agents and chat. **155 components**: the agent surfaces and the generic chrome they are built from. The visual surface verb of **Chat. Build. Deploy.**

_The LoopScale brand by default. Ten runtime-swappable themes. shadcn-compatible registry. Apache-2.0._

<!-- BEGIN:counts -->
[![license](https://img.shields.io/badge/license-Apache--2.0-556B00?style=flat-square)](./LICENSE)
[![react](https://img.shields.io/badge/react-18+-556B00?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![tests](https://img.shields.io/badge/tests-2737%20passing-success?style=flat-square)](#development)
[![components](https://img.shields.io/badge/components-153-556B00?style=flat-square)](#component-catalog)
[![shadcn](https://img.shields.io/badge/shadcn-compatible-000?style=flat-square)](https://ui.shadcn.com/docs/registry)
<!-- END:counts -->

[Try it](https://ui.getloopscale.com/) · [Quickstart](#quickstart) · [Components](#component-catalog) · [Themes](#themes) · [Contributing](./CONTRIBUTING.md) · [Security](https://github.com/getloopscale/loopzero-ui/security/policy)

</div>

---

## The shift

There is a version of your product where the agent UI is half-built before you start.

The chat thread, the tool calls, the streaming assistant message, the model selector, the cost meter, the context window indicator, the audit log row, the permission modal, the build log stream — all rendered. All themed. All accessible. You write product logic. The interface ships with you.

## Why `loopzero-ui`

Most component libraries optimize for marketing pages. `loopzero-ui` is built for the surfaces that AI agents actually need — surfaces where transparency, density of information, and developer trust matter more than hero sections.

- **Built for AI agents.** Primitives for skills, cron jobs, permission matrices, MCP servers, memory editing, hook config, audit logs, model cards, token usage charts, sub-agent dispatch — the components a transparent agent UI actually needs.
- **The generic chrome ships too.** `Button`, `Input`, `Select`, `Dialog`, `Sheet`, `Sidebar`, `TopNav`, `DataTable`, `Toaster` and the rest of the primitives the agent components are made of are in this package, so an app needs no second component library.
- **Themeable at runtime.** Ten themes out of the box, the LoopScale brand by default, swapped live via `<ThemeProvider />` — or define your own with `defineTheme()`.
- **shadcn-compatible registry.** Copy individual components into your project (`npx shadcn add …`) or install the whole package — your call.
- **shadcn v4 conventions.** Every component emits `data-slot` (and `data-variant`/`data-size` where it varies) so you target and override styles by attribute, not Tailwind class order. The `"use client"` directive is preserved in the build, so client components are safe to import into a React Server Component tree when installed from npm.
- **Per-subpath types.** `import { AgentEvent } from "loopzero-ui/agent-event"` resolves an isolated `AgentEvent` declaration, not the whole barrel's type surface.
- **Standard React + Tailwind package.** React is the only required peer (18 or 19); Radix UI, CVA, cmdk, and lucide ship as dependencies. Pairs with LoopZero, or runs standalone in any React app.

The agent UI gap is real — most teams reach for shadcn for the primitives and build the agent-specific parts from scratch, losing weeks before shipping a real surface.

| Surface need                                                          | `loopzero-ui`                                                                           | shadcn / Radix        | Tremor  | Build it yourself |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------- | ------- | ----------------- |
| Generic primitives (buttons, tables, dialogs)                         | **Yes** (same Radix foundation)                                                         | Yes                   | Limited | Slow              |
| Agent-specific primitives (`AgentEvent`, `ToolCall`, `MCPServerCard`) | **Yes**                                                                                 | None                  | None    | Weeks             |
| Ten runtime-swappable themes                                          | **Built-in**                                                                            | DIY                   | DIY     | DIY               |
| shadcn-compatible registry                                            | **Yes**                                                                                 | Original              | No      | N/A               |
| ESM-only, tree-shake via barrel                                       | **Yes**                                                                                 | Yes                   | Yes     | DIY               |
| a11y enforced as a quality gate                                       | **Yes** — axe over every story, plus a gate-enforced floor of 30 interactive primitives | Per-component, manual | Manual  | Often skipped     |

Same Radix UI underneath as shadcn, so there is no second design system to reconcile. The 155 components cover what an agent app would otherwise write by hand.

## What you'd build

- **Coding assistant interface.** Chat thread, streaming assistant, tool-call timeline, file diff viewer, permission matrix, sub-agent dispatch.
- **Agent dashboard.** Run stats, session timeline, MCP server admin, cron job scheduler, memory editor, audit log, model card, cost meter.
- **Internal AI tools.** Quick-action chips, intent selector, system-prompt editor, skill manager, rule editor, lane board.
- **Coding-agent onboarding.** Folder selector, recent folders list, project switcher, build log stream.

> Moving an app off `@getloopscale/ui`? The generic primitives here keep its names and props: `node node_modules/loopzero-ui/codemod/primitives-to-loopzero-ui.mjs $(git ls-files "*.ts" "*.tsx")` points the imports at `loopzero-ui`. Cloud and PaaS dashboard components (deployment rows, environment variable editors, rollback flows) are not part of this package.

---

## How it works

Below this line, full technical vocabulary is in play. Installation, themes, the component catalog, design system, quality gates.

## Quickstart

### Option A — install the package

```bash
pnpm add loopzero-ui
```

Import the styles once, at the entry point of your app. Without Tailwind, use the precompiled
stylesheet, which carries the tokens and every class the components use:

```css
/* app entrypoint */
@import "loopzero-ui/fonts.css";
@import "loopzero-ui/components.css";
```

If your app already builds with Tailwind CSS 4, import `styles.css` instead. It starts with
`@import "tailwindcss"`, so `tailwindcss` 4 has to be installed:

```css
@import "loopzero-ui/tokens.css";
@import "loopzero-ui/styles.css";
```

```tsx
import { ThemeProvider, builtinThemes, AgentEvent, ToolCall } from "loopzero-ui";

export default function App() {
  return (
    <ThemeProvider themes={builtinThemes} defaultTheme="loopscale" defaultMode="dark">
      <AgentEvent kind="thinking" text="Reading repository structure..." />
      <ToolCall name="readFile" status="completed" />
    </ThemeProvider>
  );
}
```

### Option B — copy individual components (shadcn-style)

```bash
npx shadcn@latest add https://ui.getloopscale.com/r/agent-event.json
npx shadcn@latest add https://ui.getloopscale.com/r/tool-call.json
```

> `https://getloopscale.github.io/loopzero-ui/r/` serves the same files. To try a component first, open [ui.getloopscale.com](https://ui.getloopscale.com/).

Every item under [`registry/r/`](./registry/r) is a standalone copy-paste unit with its dependencies declared.

**Precondition.** Copy-paste install requires `@/` configured as a path alias in your `tsconfig.json` (`{ "paths": { "@/*": ["./src/*"] } }`) — the shadcn-ui 2.0 convention. Inlined source uses `@/lib/cn` and similar `@/components/ui/...` imports. If your project uses a different alias (Vite default `~/`, etc.), either add the `@/` mapping or rewrite the imports after copy-paste. The shipped `registry/index.json` declares this requirement under `metadata.requires.tsconfigPathAlias`.

### SSR / Server Components

Inject `<ThemeScript>` in `<head>` to prevent FOUC and hydration mismatch. Give it the same
props as the provider — the two resolve the mode separately, and a disagreement repaints the
page at hydration, which is the flash you were preventing:

```tsx
import { ThemeProvider, ThemeScript, builtinThemes } from "loopzero-ui";

<html lang="en" suppressHydrationWarning>
  <head>
    <ThemeScript defaultTheme="loopscale" defaultMode="dark" />
  </head>
  <body>
    <ThemeProvider themes={builtinThemes} defaultTheme="loopscale" defaultMode="dark">
      {children}
    </ThemeProvider>
  </body>
</html>;
```

Every component renders on the server, and a Server Component can import from the root or from a
subpath. A component that needs the browser is marked `"use client"`, so its props have to be
serializable when a Server Component renders it: pass data and elements, and keep callbacks such as
`onSelect` in a Client Component of your own.

`<Markdown>` and `<ChatMessageResponse>` load their parser on first use and show plain text until it
arrives. Call `await preloadMarkdown()` once at startup, on the server and on the client, and a
complete document is formatted from the first render.

### Option C — point your AI assistant at `llms.txt`

For AI coding assistants (Claude Code, Cursor, Codex), [`llms.txt`](./llms.txt) is the factual ground truth of the library — package name, import paths, component inventory, the taxonomy rule, locked conventions and anti-patterns. It ships inside the npm tarball, so an assistant working in a consumer project can read it from `node_modules/loopzero-ui/llms.txt`.

---

## A team of bots

`BotFace` is a face that moves with what the bot is doing, and the other bot components are built
around it: a roster, a gallery of ready-made bots, signed messages, receipts of the work done, what the
bot remembers, a profile form, routines, team rules and the frame of the bot's live screen. Each takes data and callbacks, and every text has a `labels` prop.

```tsx
import { BotFace, BotRoster, BotStatus, botFaceFor } from "loopzero-ui";

<BotRoster bots={bots} activeHandle="scout" onSelect={openConversation} />
<BotStatus name="Scout" activity="search" detail="12 sources so far" />
<BotFace look={botFaceFor("scout")} mood="waiting" label="Scout is waiting for you" />
```

A look is plain data: one of 15 shapes and 10 colors, and optionally `hair`, `eyes`, a `finish` and
an `item` that tells the job, as in `{ shape: "egg", color: "blue", hair: "flame", item: "mail" }`.
`style: "minimal"` leaves only the shape and two eyes: the face folds into three dots while it thinks
and into an exclamation mark when it fails. `BotFacePicker` edits all of it.

`mood` says how the bot is, and `activity` what it is busy with: one of 15, such as `search`,
`document`, `email`, `code` or `approval`, acted out in front of the face from 36 pixels up. With
`followPointer` the head turns to the pointer, and `followPointer="hover"` does it only while the
pointer is over the face, as `BotStatus`, `BotRoster` and `BotGallery` do.

`botFaceForDepartment("engineering", "scout")` puts the bot in the uniform of its department, with
headphones and code in hand, and keeps the shape and color `botFaceFor` gives that handle.

`botFaceSvg(look)` returns the same drawing as SVG text, for the picture a chat app shows beside each
message. The motion stops for people who ask the system for less of it. It ships in `styles.css`; an app that imports only part of the CSS adds
`loopzero-ui/bot-face/animations.css`. **Screens / Bot Team** in Ladle shows them all working together.

---

## Component catalog

<!-- BEGIN:component-catalog-intro -->
**155 components**, organized by mechanical rule: a _primitive_ imports no other `loopzero-ui` component; a _composite_ does.
<!-- END:component-catalog-intro -->

<details>
<summary>
<!-- BEGIN:primitives-count -->
**Primitives** (95) — building blocks
<!-- END:primitives-count -->
</summary>

<!-- BEGIN:primitives -->
`AgentErrorCard` · `AgentEvent` · `AgentHandoff` · `AgentProfile` · `AgentStartingState` · `AgentStreaming`
`Alert` · `ApprovalModeSelector` · `ArtifactPreview` · `AttachmentChip` · `AuditLogEntry` · `AutoCompactNotice`
`Badge` · `BotFace` · `BotFacePicker` · `BranchIndicator` · `BrowserControls` · `BuildLogStream`
`Button` · `CapabilityIndicator` · `Card` · `ChannelCard` · `ChatThread` · `Checkbox`
`CodeReviewPanel` · `ContextCard` · `ContextWindowBar` · `CopyButton` · `CostMeter` · `CreatedFilesCard`
`CronJobCard` · `Dialog` · `DiffViewer` · `DropdownMenu` · `EmptyState` · `ExportChatDialog`
`FolderContextCard` · `FolderSelector` · `FormField` · `GatewayStatusIndicator` · `HookConfig` · `HookEventLog`
`Input` · `IntentSelector` · `Label` · `LaneBoard` · `MCPServerCard` · `MemoryEditor`
`MentionMenu` · `MetaLine` · `ModelCard` · `ModelEffortPicker` · `ModelSelector` · `NativeSelect` · `NavRail` · `Pagination` · `PermissionMatrix`
`Progress` · `ProgressChecklist` · `ProjectSwitcher` · `QuickActionChips` · `RadioGroup` · `RecentFoldersList`
`ResizableHandle` · `ResizablePanel` · `ResizablePanelGroup` · `RuleCard` · `RunStats` · `RunStatusPill`
`RunningTasksPanel` · `Select` · `SessionListItem` · `SessionTimeline` · `Sheet` · `Sidebar`
`Skeleton` · `SkillCard` · `StepsRail` · `SubAgentDispatch` · `Switch` · `SystemPromptEditor`
`Table` · `TaskNode` · `TaskPlan` · `TerminalPanel` · `Textarea` · `ThinkingLevelSelector`
`Toast` · `Toaster` · `TokenUsageChart` · `ToolCall` · `ToolCallCard` · `ToolResult`
`ToolsList` · `Tooltip` · `TopNav` · `WorkLog`
<!-- END:primitives -->

</details>

<details>
<summary>
<!-- BEGIN:composites-count -->
**Composites** (61) — assembled flows
<!-- END:composites-count -->
</summary>

<!-- BEGIN:composites -->
`AgentComposer` · `AgentEditor` · `AgentStream` · `AgentTimeline` · `AgentToolRenderer` · `ApprovalCard` · `AutopilotSwitch` · `BotComputerPanel` · `BotGallery` · `BotMemoryList` · `BotMessage` · `BotProfileForm` · `BotRoster` · `BotRosterItem` · `BotRoutineForm` · `BotRoutineList` · `BotStatus` · `BotWorkReceipt` · `ChatComposer` · `ChatMessage` · `ChatMessageAction` · `ChatMessageActions` · `ChatMessageBranch` · `ChatMessageBranchContent` · `ChatMessageBranchNext` · `ChatMessageBranchPage` · `ChatMessageBranchPrevious` · `ChatMessageBranchSelector` · `ChatMessageContent` · `ChatMessageResponse` · `ChatMessageRoot` · `ChatMessageToolbar` · `ChoicePrompt` · `CodeBlock` · `ConfirmPrompt` · `CronJobsList` · `DataPart` · `DataTable` · `DeleteBotButton` · `FilePart` · `MCPServerList` · `FlowCanvas` · `Markdown` · `MessageMarks` · `MultiSelectPrompt` · `NewBotDialog` · `PermissionModal` · `PreviewPanel` · `ReasoningPart` · `RuleEditor` · `SkillEditor` · `SkillsList` · `SourceDocumentPart` · `SourceUrlPart` · `StabilityBundleViewer` · `TaskHeader` · `TeamRulesDialog` · `TextPart` · `TextPrompt` · `ToolCallPart` · `UsageMeter`
<!-- END:composites -->

</details>

Browse them all in **Ladle**:

```bash
pnpm dev   # http://localhost:61000
```

---

## Themes

Ten themes ship out of the box, all driven by the same token set. `loopscale`, the brand, is the default and the values in `tokens.css`; the other nine are opt-in. Swap at runtime with `<ThemeProvider />` + `<ThemeSwitcher />`; `builtinThemes` is the array of all of them.

| Theme                   | Vibe                                                |
| ----------------------- | --------------------------------------------------- |
| `loopscale` _(default)_ | The LoopScale brand: ink and paper, one lime accent |
| `classic-paper`         | Warm light, document-first reading                  |
| `aurora-terminal`       | High-contrast dev terminal feel                     |
| `vercel-mono`           | Monochrome, hairline borders                        |
| `github-dark`           | Familiar code-host dark                             |
| `dracula`               | The editor classic                                  |
| `one-dark`              | Atom's palette                                      |
| `anthropic-style`       | Warm neutrals, low chroma                           |
| `openai-style`          | Clean greys, green accent                           |
| `linear-glass`          | Translucent surfaces, cool blues                    |

Nine more come in a separate list, `extraThemes`, so an app that passes `builtinThemes` does not carry them. Add the list, or import one theme by name.

| Theme            | Vibe                                    |
| ---------------- | --------------------------------------- |
| `catppuccin`     | Soft pastels, Latte and Mocha           |
| `solarized`      | Cream paper in light, deep teal in dark |
| `gruvbox`        | Warm retro contrast, orange accent      |
| `tokyo-night`    | Neon blues and violets on night indigo  |
| `supabase-style` | Emerald on neutral grays                |
| `stripe-style`   | Violet on white, deep navy in dark      |
| `cursor-style`   | Orange on warm grays                    |
| `airbnb-style`   | Coral on white, charcoal in dark        |
| `grok-style`     | Black and white, round, sunset orange   |

The palettes start from [Catppuccin](https://github.com/catppuccin/catppuccin), [Solarized](https://github.com/altercation/solarized), [Gruvbox](https://github.com/morhetz/gruvbox), [Tokyo Night](https://github.com/folke/tokyonight.nvim) and [awesome-design-md](https://github.com/voltagent/awesome-design-md). Some colors were made lighter or darker so that text reaches a contrast of 4.5:1. The colors of `grok-style` start from the public pages of grok.com. The five `-style` themes of this list are inspired by those companies and not affiliated with them.

```tsx
import { ThemeProvider, ThemeSwitcher, builtinThemes } from "loopzero-ui";

<ThemeProvider defaultTheme="loopscale" themes={builtinThemes}>
  <ThemeSwitcher />
  {/* your app */}
</ThemeProvider>;
```

With all nineteen, pass `themes={[...builtinThemes, ...extraThemes]}`.

### Fonts, corners and shadows

Each theme also sets its corners and shadows, and all but LoopScale name fonts of their own. Those fonts are open and ship in the package, in a separate file:

```css
@import "loopzero-ui/styles.css";
@import "loopzero-ui/theme-fonts.css";
```

A browser downloads only the fonts of the theme on the page. Without the second import, the themes use the fonts of LoopScale or of the system. The files hold the Latin subset; other scripts fall back too.

### The color of the main button

The main button and the selected item use the `action` token. LoopScale and Vercel Mono leave it in the color of the text; every other theme gives it the primary color. In a theme of your own, set `action: "var(--primary)"` and `"action-foreground": "var(--primary-foreground)"` to do the same.

### Your own theme

```ts
import { defineTheme } from "loopzero-ui";

export const mine = defineTheme({
  name: "mine",
  // `light` and `dark` are Partial<ColorScale> — omit what you don't change.
  dark: { background: "#131314", card: "#1e1f20", success: "#81c995" },
  fonts: { body: "Roboto, sans-serif", mono: "Roboto Mono, monospace" },
});
```

Pass it in `themes={[mine]}`. Components read the tokens, so changing `success` moves every status
pill, capability indicator and session dot with it — including the semantic and `status-*` families,
not just surfaces.

**Overriding a single token in your own CSS** also works: the palette ships inside `@layer theme`,
so both unlayered CSS and `@layer base` in your app win over it. (Before the fix for
[#72](https://github.com/getloopscale/loopzero-ui/issues/72) the tokens were unlayered and silently
outranked anything a consumer wrote — a full `defineTheme` was the only way through.) Use
`defineTheme` for a palette, a CSS override for one value in one place.

---

## Design system: LoopScale

Ink and paper neutrals with lime as the only brand color. Dark is the default mode; light is a
full peer.

| Token                                           | Light              | Dark               |
| ----------------------------------------------- | ------------------ | ------------------ |
| Background                                      | `#F4F3EF` paper    | `#111415` ink      |
| Card                                            | `#FBFAF7`          | `#181C1D`          |
| Border                                          | `#DCDAD3`          | `#2A3032`          |
| Text                                            | `#16191A`          | `#E7E6E0` bone     |
| Muted text                                      | `#5A615F`          | `#9BA29F`          |
| Primary (the brand color as text, links, focus) | `#556B00` olive    | `#C4E34F` lime     |
| Accent (lime fill, ink text on top)             | `#C4E34F`          | `#C4E34F`          |
| Display and body font                           | **Hanken Grotesk** | **Hanken Grotesk** |
| Mono (code, labels, numbers)                    | **JetBrains Mono** | **JetBrains Mono** |

Lime has no contrast as text on paper, so the light theme uses the olive for anything that has to
be read, and lime appears there only as a fill with ink text. Status colors (`success`,
`warning`, `destructive`, `info`) carry state and nothing else. Surfaces are flat: the shadow and
glow tokens are `none`, and depth comes from the two background steps and a 1px border. Radii are
4px (chips), 7px (buttons, inputs), 10px (panels) and full (pills). Every text pair clears WCAG AA
(4.5:1) in both modes.

**Type scale:** `64 / 48 / 40 / 32 / 28 / 24 / 20 / 18 / 14 / 13 / 12` px.

### Fonts

`loopzero-ui/styles.css` self-hosts Hanken Grotesk and JetBrains Mono as variable
woff2 files under `dist/fonts/`, with their SIL Open Font License texts next to them. No request
leaves your origin. To load them from Google Fonts instead, import
`loopzero-ui/fonts-cdn.css` together with `loopzero-ui/tokens.css`
rather than `styles.css`.

The CSS variables (`--font-body`, `--font-display`, `--font-mono`) already name both families, so
no component changes when you switch.

---

## Development

```bash
pnpm install
pnpm dev               # Ladle component preview (http://localhost:61000)
pnpm test              # Vitest (vitest run)
pnpm test:watch        # Vitest watch mode
pnpm test:coverage     # Vitest with coverage report
pnpm typecheck         # tsc --noEmit
pnpm lint              # Biome check
pnpm lint:fix          # Biome check --write
pnpm build             # tsup → dist/
```

---

## Architecture

```
src/
  components/
    primitives/    atomic building blocks (no internal loopzero-ui deps)
    composites/    assembled flows (compose primitives via barrel imports)
  foundations/     Ladle stories for colors, typography, spacing, elevation, motion
  themes/          ThemeProvider, ThemeScript, ThemeSwitcher, ten themes
  styles/          tokens.css, fonts.css, global.css
  lib/             cn, types
  test/            Vitest setup (with happy-dom polyfills)
.ladle/            Ladle config
registry/          index.json and r/, the shadcn-compatible registry items
```

---

## Bundle & module format

- **ESM-only** — `loopzero-ui` ships a single `dist/index.js` (ESM) plus
  per-component `dist/primitives/` and `dist/composites/` modules with their type declarations. No CJS
  build. Consumers running on CommonJS Node need to transpile or use a
  bundler. This is intentional: modern ESM-first React toolchains are the
  target.
- **Tree-shaking via the barrel** — modern bundlers (Vite, esbuild, Rollup,
  webpack 5, Bun) read the `sideEffects: ["**/*.css"]` hint and tree-shake
  unused components from the barrel import (`import { AgentEvent } from
  "loopzero-ui"` drops every other component from the final bundle). No
  per-component subpath exports are needed for this to work.
- **Subpath imports** resolve to a module and a declaration of their own
  (`loopzero-ui/agent-event` is `dist/primitives/agent-event/index.js`), and shared code lives in
  chunks they import. A runtime that does not tree-shake (Jest, the Node REPL, ESM in the browser
  without a bundler) loads less from a subpath than from the root.
- **CSS distribution** — `dist/styles.css` is the single import for apps on Tailwind CSS 4
  (combines tokens, fonts self-hosted, Tailwind base/components/utilities) and needs
  `tailwindcss` installed. `dist/components.css` is the precompiled stylesheet for apps
  without Tailwind; pair it with `loopzero-ui/fonts.css`.
  `loopzero-ui/tokens.css`, `loopzero-ui/fonts.css`, and
  `loopzero-ui/fonts-cdn.css` (opt-in) are available for finer control.
- **Self-hosted fonts** — Hanken Grotesk + JetBrains Mono ship as variable woff2
  under `dist/fonts/` (about 130 KB total). Opt into Google Fonts CDN with
  `@import "loopzero-ui/fonts-cdn.css"` instead of the default if you
  prefer not to host static assets.

---

## Status

Honest claims only.

<!-- BEGIN:production-stats -->
- **Production.** 155 components, 2737 tests passing, zero a11y violations across the axe sweep over every story, bundle size enforced. Quality gates run on every PR.
<!-- END:production-stats -->
- **Registry distribution.** Served at `https://ui.getloopscale.com/r/` with the site and at `https://getloopscale.github.io/loopzero-ui/r/` on GitHub Pages. Every push to `main` updates both.
- **ESM-only.** Modern bundlers only. Consumers on CommonJS Node need to transpile or use a bundler.
- **Component count is the floor, not the ceiling.** New AI-agent surfaces ship through PRs; every addition runs the same quality gates.

## Languages

The built-in words are English. Wrap the app in `<I18nProvider>` to change them, and to change
language while the app runs, pass another `locale`:

```tsx
import { I18nProvider } from "loopzero-ui";

<I18nProvider locale={locale} catalogues={{ es: { "chatComposer.send": "Enviar" } }}>
  {children}
</I18nProvider>;
```

English, Brazilian Portuguese (`pt`, which `pt-BR` finds) and Swedish ship with the package. A key your catalogue leaves out stays in English, counts
follow the plural rules of the locale, and a `labels` prop still wins over the catalogue.

## Long conversations

`<ChatThread stickToBottom>` follows the end while an answer arrives, stops when the person scrolls
up and shows a button back to the latest message. Add `virtualized` when a conversation runs to
hundreds of messages: only the ones near the screen are mounted, and a screen reader still hears the
new ones.

## Engines (isolated subpaths)

Engines ship as bundle-isolated subpaths — they are NOT in the main barrel (`loopzero-ui`). Each one has its own dist file, its own optional peer-deps, and its own RFC.

```bash
# Whiteboard — view-only renderer for JSON in Excalidraw style.
pnpm add loopzero-ui roughjs perfect-freehand
```

```tsx
import { Whiteboard, type WhiteboardData } from "loopzero-ui/whiteboard";

const scene: WhiteboardData = {
  version: 1,
  width: 600,
  height: 400,
  elements: [
    { type: "rect", x: 50, y: 50, w: 120, h: 60, label: "User" },
    { type: "ellipse", x: 350, y: 50, w: 120, h: 60, label: "DB" },
    { type: "arrow", x: 170, y: 80, to: [350, 80], label: "query" },
  ],
};

<Whiteboard data={scene} fitOnLoad />;
```

```bash
# Slide — view-only renderer for markdown + YAML frontmatter, Marp-inspired.
pnpm add loopzero-ui mdast-util-from-markdown mdast-util-gfm \
  micromark-extension-gfm mdast-util-to-hast hast-util-sanitize \
  hast-util-to-jsx-runtime yaml
```

```tsx
import { Slide } from "loopzero-ui/slide";
import "loopzero-ui/slide/themes/default.css";

const md = `---
theme: default
lang: en-US
---

# Pull Request #142

Adds rate limiting to the public API.

- Refill rate: 100 req/sec
- Burst capacity: 200 tokens`;

<Slide markdown={md} aspectRatio="16:9" />;
```

Note: IDs generated from markdown headings are prefixed with `user-content-` by the default sanitize schema (`hast-util-sanitize` clobber protection). Consumers wanting raw anchors override via the `components` prop.

```bash
# SlideDeck — multi-slide deck w/ navigation, presenter, fullscreen, PDF.
pnpm add loopzero-ui mdast-util-from-markdown mdast-util-gfm \
  micromark-extension-gfm mdast-util-to-hast hast-util-sanitize \
  hast-util-to-jsx-runtime yaml
```

```tsx
import { SlideDeck } from "loopzero-ui/slide-deck";
import "loopzero-ui/slide/themes/default.css";

const deck = `# Welcome

A multi-slide deck.

<!-- notes: lembre da agenda -->

---

# Navigation

Use ← / → / Space, swipe on mobile, or click thumbnails.

---

# Done`;

<SlideDeck slides={deck} transition="fade" />;
```

| Engine                                                                    | Subpath                  | Status    |
| ------------------------------------------------------------------------- | ------------------------ | --------- |
| Whiteboard (view-only, JSON → SVG, Excalidraw aesthetic)                  | `loopzero-ui/whiteboard` | Available |
| Slide (view-only, markdown → themed surface, Marp-inspired)               | `loopzero-ui/slide`      | Available |
| SlideDeck (multi-slide deck w/ navigation + presenter + fullscreen + PDF) | `loopzero-ui/slide-deck` | Available |
| Diagram                                                                   | TBD                      | Roadmap   |

Each engine ships behind the same gate chain (test + story + a11y + registry + bundle isolation). No version commitment for the Roadmap items — these are not on the 0.1 / 1.0 line.

## Roadmap

The component count is the floor, not the ceiling. The next surfaces on the roadmap are creative and authoring tools — built in-house under the same quality gates, not third-party wrappers.

| Item                 | Type      | Inspiration      | Status         |
| -------------------- | --------- | ---------------- | -------------- |
| Slide engine         | Primitive | Marp             | Explorer (RFC) |
| Slide deck composite | Composite | Marp / Reveal.js | Explorer (RFC) |
| Diagram engine       | Primitive | Mermaid          | Explorer (RFC) |

Each engine is a multi-quarter effort and lands through an individual RFC. No version commitment yet — these are not on the 0.1 / 1.0 line. Each engine ships behind the same gate chain (test + story + a11y + registry + bundle). Names will be locked at RFC time, not before.

## License

[Apache-2.0](./LICENSE) © [getloopscale.com](https://getloopscale.com)

## Community

- Discord: https://discord.getloopscale.com/
- X: https://x.com/getloopscale
- LinkedIn: https://linkedin.com/company/getloopscale
