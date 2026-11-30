<div align="center">

<img src="https://raw.githubusercontent.com/getloopscale/loopzero-ui/main/assets/banner.svg" alt="loopzero-ui: React components for AI-agent interfaces" width="840" />

</div>

# loopzero-ui

React components for agent interfaces: chat threads, streaming messages, tool-call cards, permission dialogs, token and cost meters, and model pickers. It has 104 components, the LoopScale brand by default and ten themes you can swap at runtime. It is the web interface layer of [LoopZero](https://github.com/getloopscale/loopzero), and it also runs alone in any React app.

## Install

```bash
npm install loopzero-ui
```

Import the styles once, at the entry point of your app:

```css
@import "loopzero-ui/tokens.css";
@import "loopzero-ui/styles.css";
```

Then render components inside a theme provider:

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

React 18 or 19 and Node 22.12 or newer are required.

## Documentation

The package README has the rest: the component catalog, themes, server rendering, copying single components in the shadcn style, and the quality gates. Read it at [`packages/ui/README.md`](packages/ui/README.md). It is also the page npm shows.

## Repository layout

| Path | What it is |
|---|---|
| [`packages/ui`](packages/ui) | The published package `loopzero-ui`: source, tests, registry, the Ladle catalog and the product documentation |
| `assets/` | Artwork used by the READMEs. The banner URL points at `main/assets/`, so it lives at the root |
| `.github/`, `.githooks/` | CI and local gates for the whole repository |

The root `CHANGELOG.md` is a link to the package's changelog, so there is one source and it ships in the published tarball.

## Develop

Run from the root. Turborepo runs each command in the package:

```bash
pnpm install         # installs the whole workspace
pnpm build
pnpm test
pnpm typecheck
pnpm lint
pnpm dev             # the Ladle component catalog
pnpm quality:gates   # every gate of the package
```

A script that exists only in the package runs with `pnpm --filter=loopzero-ui run <script>`.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
