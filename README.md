<p align="center">
  <img src="./assets/loopzero-ui-header.png" alt="LoopZero UI, React components for agent interfaces. 104 components, 10 themes, React 18.2 or newer." width="100%">
</p>

<h1 align="center">React components for agent interfaces.</h1>

<p align="center">
  Chat threads, streaming messages, tool-call cards, permission dialogs, token and cost meters, and model pickers.<br>
  The LoopScale brand by default, and ten themes you can swap at runtime.<br>
  It is the web interface layer of <a href="https://github.com/getloopscale/loopzero">LoopZero</a>, and it also runs alone in any React app.
</p>

<p align="center">
  <a href="#install"><strong>Install</strong></a> ·
  <a href="#documentation"><strong>Documentation</strong></a> ·
  <a href="#repository-layout"><strong>Repository layout</strong></a> ·
  <a href="#develop"><strong>Develop</strong></a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-C4E34F?style=flat-square&labelColor=111415"></a>
  <a href="https://www.npmjs.com/package/loopzero-ui"><img alt="npm" src="https://img.shields.io/npm/v/loopzero-ui?style=flat-square&label=loopzero-ui&color=C4E34F&labelColor=111415"></a>
  <a href="https://github.com/getloopscale/loopzero#status"><img alt="Status" src="https://img.shields.io/badge/status-beta-C4E34F?style=flat-square&labelColor=111415"></a>
</p>

<table>
  <tr>
    <td align="center"><strong>104</strong><br>components</td>
    <td align="center"><strong>10</strong><br>themes</td>
    <td align="center"><strong>React 18.2+</strong><br>and React 19</td>
    <td align="center"><strong>Apache-2.0</strong><br>copy one component or install all</td>
  </tr>
</table>

## Install

```bash
npm install loopzero-ui
```

Import the styles once, at the entry point of your app. Without Tailwind, use the precompiled
stylesheet:

```css
@import "loopzero-ui/fonts.css";
@import "loopzero-ui/components.css";
```

If your app already builds with Tailwind CSS 4, import `styles.css` instead, which needs
`tailwindcss` 4 installed:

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

React 18 or 19 and Node 22.19 or newer are required.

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
