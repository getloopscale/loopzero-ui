# Contributing to `loopzero-ui`

Welcome — this document is the operational handbook for the library. The
strategic context (mission, narrative, four pillars) lives in the package's
`packages/ui/README.md`. This file is about the day-to-day mechanics of shipping code to `loopzero-ui`.

By taking part you agree to the [Code of Conduct](https://github.com/getloopscale/.github/blob/main/CODE_OF_CONDUCT.md). Security
problems do **not** go in an issue — see the [security policy](https://github.com/getloopscale/loopzero-ui/security/policy).

---

## TL;DR

1. Work on `workspace` — never commit directly to `develop` or `main`, and don't
   create feature branches. See "Branch topology" below.
2. Add or modify components under `packages/ui/src/components/primitives/` or
   `packages/ui/src/components/composites/`.
3. Run the checks under "Checks" locally — they have to be green before you open a PR.
4. Update `packages/ui/CHANGELOG.md` under `## [Unreleased]` for every visible change.
5. Run `pnpm changeset` if the change should ship — it is what decides the next
   version number. See "Releases" below.
6. Open a PR. The reviewer will look for: taxonomy compliance, registry
   honesty, design-system fidelity, accessibility evidence, test coverage.

---

## Setup

```bash
git clone https://github.com/getloopscale/loopzero-ui.git
cd loopzero-ui
pnpm install
pnpm dev   # Ladle on http://localhost:61000
```

Requirements:
- Node.js >= 22.19.0
- pnpm 10.x (we pin via `packageManager`)
- A terminal that handles UTF-8 (font sample text contains diacritics)

### Where things live

This repository is a pnpm workspace and the published package is `packages/ui`. The
root carries CI, the git hooks and the workspace manifests; everything else — `src/`,
`tests/`, `registry/`, the Ladle config — is inside the package.

**Every relative path in this document is relative to `packages/ui/`**, and so is every
command that is not one of the root-level ones below. `cd packages/ui` first, or reach
them from the root with `pnpm --filter=loopzero-ui run <script>`.

Root-level commands: `pnpm install`, `pnpm build`, `pnpm test`, `pnpm typecheck`,
`pnpm lint`, `pnpm dev`, `pnpm changeset`.

---

## The taxonomy rule (non-negotiable)

A component goes under `primitives/` **if and only if** it does not value-import
another `loopzero-ui` component. Otherwise it goes under `composites/`.

There's no discretionary call.

**Allowed imports for primitives:**
- React (`react`, hooks)
- Radix primitives (`@radix-ui/react-*`)
- Icon libraries (`lucide-react`)
- `class-variance-authority`, `clsx`, `tailwind-merge`
- `../../../lib/cn.js`, `../../../types/*.js` (utilities & shared types)
- Type-only imports from another LoopZero component (e.g. `import type { Skill } from "../skill-card/skill-card.js"`)

**Forbidden in primitives:**
- Value-importing `CostMeter`, `ModelCard`, `AgentEvent`, etc. from a sibling
  primitive folder — even if it "feels" atomic. Move to composites.

**Forbidden everywhere in `src/components/**`:**
- **Literal Tailwind color classes** (`bg-emerald-500`, `text-amber-600/40`,
  `border-blue-500`, etc.). Components MUST consume semantic tokens
  (`bg-primary`, `bg-success`, `bg-status-online`, `text-destructive`, ...)
  so theme switching propagates.
- Whitelisted paths: `*.test.tsx`, `*.stories.tsx` (allowed to demonstrate raw
  colors).

**Allowed exceptions ("Global Provider Primitives"):**
- `Toaster` and `ThemeProvider` are app-wide context providers, traditionally
  classified as primitives across shadcn-aligned design systems. They live in
  `src/components/primitives/toast/` and `src/themes/`.

---

## Adding a new component

1. **Decide the public API first.** Sketch the JSX you want consumers to
   write. If it requires reaching for another LoopZero component, the component
   is a composite — full stop.
2. **Pick the folder:**
   - `src/components/primitives/<kebab-name>/` for atoms.
   - `src/components/composites/<kebab-name>/` for assemblies.
3. **Required files:**
   ```
   <name>.tsx           // implementation, exports the named component
   <name>.test.tsx      // smoke + behavior + a11y (vitest-axe for interactive)
   <name>.stories.tsx   // Ladle story under `Primitives / <Group> / <Name>` or `Composites / <Group> / <Name>`
   index.ts             // re-export only; one line: export { Component } from "./<name>.js";
   ```
4. **Export from the barrel.** Add a named export to `src/index.ts` in the
   appropriate section (Primitives vs Composites), and add the subpath to
   `package.json#exports`.
5. **Add a registry item.** Create `registry/r/<name>.json` with the
   shadcn schema and list it in `registry/index.json`. Every `registry:ui` /
   `registry:block` MUST list `tailwind-preset` in `registryDependencies` so the
   consumer's `npx shadcn add <name>` resolves the typescale tokens.
6. **Run the checks** locally before the PR. It's not optional.

---

## Checks

```bash
pnpm format:check        # Biome formatting
pnpm lint:ci             # Biome lint (strict, organize-imports)
pnpm validate:naming     # ls-lint file naming
pnpm typecheck           # tsc --noEmit
pnpm quality:knip        # unused files, exports and dependencies
pnpm test                # Vitest run
pnpm build               # tsup → dist/
pnpm test:contract       # tests that read the built dist/
pnpm quality:a11y        # axe over every Ladle story
pnpm ladle:build         # Ladle build, read by the visual tests
pnpm quality:visual:docker  # screenshots of every story and theme, after ladle:build and build
```

A change of look fails the visual tests. Run `pnpm ladle:build` and `pnpm quality:visual:update`,
look at the images that changed, and commit them with the change. When CI fails, the `visual-diffs-<n>`
artifact of the run has the expected image, the actual one and the difference.

---

## Registry distribution

Every component is shipped two ways:

1. **As part of the package** — `pnpm add loopzero-ui`, then
   `import { AgentEvent } from "loopzero-ui"`. ESM-only, tree-shakable.
2. **As copy-paste via shadcn CLI** — `npx shadcn add https://getloopscale.github.io/loopzero-ui/r/<name>.json` (branded `ui.getloopscale.com` URL pending DNS CNAME).
   The consumer's project receives the source `.tsx` file under
   `components/ui/<name>.tsx` (primitives) or `components/blocks/<name>.tsx`
   (composites).

Both paths must work.

When you add a component:
- Always add it to `registry/r/<name>.json` and `registry/index.json`.
- Always include `tailwind-preset` in `registryDependencies` — without it,
  consumers receive markup using utility classes that vanilla Tailwind
  doesn't ship.

---

## Submitting a PR

- Branch name: `feat/<thing>`, `fix/<thing>`, `chore/<thing>`,
  `docs/<thing>`. No `wip/`, no `temp/`.
- Commit messages: imperative present tense, scope prefix
  (`feat(button): ...`, `fix(registry): ...`).
- Every PR updates `CHANGELOG.md` under `## [Unreleased]`. Categories:
  `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`,
  `Breaking`. Reference issue or PR number when applicable.
- A PR that touches a component must update that component's `.test.tsx`
  (regression test for bug fixes, behavior test for new features).
- Visual diffs: paste before/after screenshots from Ladle if the visual
  output changes.

---

## Design influences

The design system was shaped by reading widely — Vercel, Linear, Tremor and
Radix Themes are the clearest influences on the neutral surfaces, the density
scale and the token model. Feature-level influences are credited inline: see the
Roadmap table in `README.md` for the engines, and the component doc comments for
the agent surfaces.

Any local scratch clones used during that reading live outside the repository and
are `.gitignore`d. They are not part of the project, not maintained, and not
referenced by any build step.

---

## Branch topology

The repository has **exactly three branches**, all permanent, and they are kept
**at the same commit**:

```
workspace ──PR──> develop ──PR + tag semver──> main
 (todo o trabalho)  (integração)                (release)
```

- **`workspace`** is where every change is born — feature, fix, refactor, docs,
  chore. It is never deleted and never recreated per task. There are **no feature
  branches**; that is why `delete_branch_on_merge` is off on this repository, so
  merging a promotion PR can never delete `workspace`.
- **`develop`** only ever advances through the `workspace → develop` PR. No
  direct commit, rebase, reset or cherry-pick, and nothing other than
  `workspace` gets merged into it.
- **`main`** is the release branch. It only moves by fast-forward to a commit
  `develop` already tested, and a push to `main` publishes a release on npm. See
  "Release process". Pushing a `v*` tag publishes nothing.

### Keeping the three at the same commit

A PR merge always leaves the source branch behind the target, so convergence is a
**two-step** promotion. Both steps matter:

1. **Merge the promotion PR with "Create a merge commit"** (`gh pr merge --merge`).
2. **Fast-forward the source branch(es) to the target**, e.g. after the
   `develop → main` merge:
   ```bash
   git push origin origin/main:refs/heads/develop
   git push origin origin/main:refs/heads/workspace
   ```
   No `--force` — the source is an ancestor, so this is a plain fast-forward.

**Do not use "Rebase and merge" or "Squash and merge" on a promotion PR.** Both
*rewrite* the commits, so the target ends up with a different SHA for the same
tree and the source branch stops being an ancestor of it. The branches then
genuinely diverge, and because force-pushing `workspace`, `develop` and `main` is
forbidden, the only way back is an extra merge commit to reconverge. Verified the
hard way: PR #37 was rebase-merged and left `develop` at `721ac07` against
`workspace` at `eaceeac` with an identical tree.

A merge commit keeps the source as an ancestor, which is exactly what makes
step 2 possible. Repairing drift is always a fast-forward — never a back-merge
into `develop`, never a force-push.

---

## Release process

Versions are cut by hand on `workspace` with [Changesets](https://github.com/changesets/changesets):

```bash
pnpm changeset          # with your change: pick patch/minor/major, write what changed
pnpm version-packages   # when cutting a release: applies every pending changeset
```

`pnpm version-packages` bumps `packages/ui/package.json` and prepends the entry to
`packages/ui/CHANGELOG.md`. Commit that like any other change and promote it.

The gate (`ci.yml`, `dep-check.yml`, `secret-scan.yml`, `workflow-lint.yml`) runs on
the push to `develop`. When `main` is fast-forwarded to that commit, `release.yml`
calls `getloopscale/shared-workflows/.github/workflows/stage-release.yml@v1`, which:

1. refuses to go on unless those four workflows passed on the same commit on `develop`;
2. installs and builds once, without running the suite again;
3. runs `npm publish` with provenance for every public package whose version is
   not on npm yet.

No step waits for a person. The trusted publisher accepts `release.yml` only in the
`npm` environment, which only `main` can deploy to.

- Semantic versioning, no exceptions. A breaking change is a `major` changeset.
- Authentication is OIDC trusted publishing. There is no npm token, and the trusted
  publisher names `.github/workflows/release.yml` and allows staging only.
  Renaming that file breaks the release.
- A version already on npm is skipped, and a stable version lower than the one on
  `latest` fails the release.

### Why the CHANGELOG has two kinds of section

`## [Unreleased]` is written by hand, per Keep a Changelog, and is where a visible
change is described for a reader. Changesets prepends its generated `## X.Y.Z`
entries above it at version time. Both are written by people — a changeset is
prose an author wrote, not a git-log dump — and the versioned sections of an
already-released version are never edited.

---

## Local development (cross-repo)

When developing a project that consumes `loopzero-ui` locally (e.g., LoopCode, LoopZero examples):

### Why not `npm link`?

`npm link` (or `npm install ../loopzero-ui`) creates a symlink that exposes
loopzero-ui's own `node_modules/react` (devDependency), causing dual-React errors
in the consumer project. This is a known Node.js limitation with symlinks +
pnpm strict hoisting. Symptoms: `"useState null"`, `"Element from older version"`.

### Workflow (2 commands)

```bash
# 1. In loopzero-ui — build + generate tarball
pnpm dev:pack

# 2. In the consumer project — install the tarball
npm install file:../loopzero-ui/dist/loopzero-ui-0.14.3.tgz
```

The tarball installs exactly like the npm registry version: no symlinks, no
nested `node_modules`, peerDependencies resolve to the consumer's copies.

After changing loopzero-ui components, re-run both commands.

### Prerequisites

Both repos must be under the same parent directory — the `loopzero-framework/`
repo group. The absolute location is up to you; the tarball dev flow only needs
them to be siblings.

## Security

See the [security policy](https://github.com/getloopscale/loopzero-ui/security/policy). In short:
report potential vulnerabilities privately via GitHub Security Advisories;
do NOT open public issues for security matters.
