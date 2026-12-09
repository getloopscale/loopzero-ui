/**
 * Contract: the barrel root exports the generic primitives that consumers import.
 *
 * Why this gate exists, measured: up to 0.19.0 the barrel re-exported the generic primitives,
 * 1.0.0 stopped, and nothing caught it. `validate-exports.mjs` checks the export map (does the
 * subpath resolve, does it import) and never which symbols the barrel carries, so five releases
 * shipped without a Button. `loopzero-plugin-canvas` and `loopzero-plugin-forms` went out with
 * `typecheck` (10 x TS2305), `build` and 4 suites red (getloopscale/loopzero-plugins#9,
 * getloopscale/loopzero-ui#40).
 *
 * The primitives are this package's own now, no longer re-exported from `@getloopscale/ui`. The
 * list below is what consumers import: the seven the plugins use, the Button of the
 * `create-loopzero` template, and every component `codemod/primitives-to-loopzero-ui.mjs`
 * rewrites an app's imports to. `Table`, `EmptyState`, `Skeleton` and `Pagination` shipped in
 * 0.3.0 without an export (getloopscale/loopzero-ui#11). Removing one is a breaking change.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { beforeAll, describe, expect, it } from "vitest";
import { assertDistPresent } from "../support/dist-gate.js";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST_INDEX = join(PKG_ROOT, "dist", "index.js");

/** Generic primitives consumers import from this barrel. */
const CONSUMED_PRIMITIVES = [
  "Alert",
  "Badge",
  "Button",
  "Card",
  "Checkbox",
  "CodeBlock",
  "CopyButton",
  "DataTable",
  "Dialog",
  "DropdownMenu",
  "EmptyState",
  "FormField",
  "Input",
  "Label",
  "Pagination",
  "Progress",
  "RadioGroup",
  "Select",
  "Sheet",
  "Sidebar",
  "Skeleton",
  "Switch",
  "Table",
  "TaskHeader",
  "Textarea",
  "Toaster",
  "Tooltip",
  "TopNav",
] as const;

// Same guard as the sibling contract suite: this validates the BUILT dist, so it
// skips cleanly before a build and turns that skip into a hard failure at the
// publish gate (`pnpm test:contract` sets LOOPZERO_REQUIRE_DIST=1).
const distBuilt = existsSync(DIST_INDEX);
assertDistPresent(distBuilt, "dist/index.js");

describe.skipIf(!distBuilt)(
  "Contract: barrel root re-exports the consumed generic primitives",
  () => {
    // Loaded once, here, rather than inside each case. Both assertions inspect the same
    // module, and the expensive part is not the assertion — it is the dynamic import of a
    // whole compiled React component library.
    //
    // That import is why this suite flaked (getloopscale/loopzero-ui#124). Under vitest's 20s
    // default it timed out four times, every occurrence on `workspace` — the branch with the
    // most concurrent pushes and so the most contended runners — while `main` and `develop`
    // passed. One run reported `environment 21.22s`: the environment alone outlasted the
    // per-test budget.
    //
    // The 60s here is sized for what this does, not for a unit test. It is deliberately not
    // a fix for slowness: if this import ever genuinely takes a minute that is a real defect
    // and the ceiling should catch it. What it stops is a gate failing for a reason other
    // than the one it measures — the message read "Test timed out", which sounds like
    // infrastructure and invites a re-run, and a gate people learn to re-run is a gate that
    // has stopped gating. This one measures something real: a missing symbol here is a
    // consumer whose build is already broken.
    let mod: Record<string, unknown>;

    beforeAll(async () => {
      mod = (await import(pathToFileURL(DIST_INDEX).href)) as Record<string, unknown>;
    }, 60_000);

    it("exports every primitive consumers import", () => {
      // Given consumers import these symbols from 'loopzero-ui',
      // When we import the built barrel,
      // Then each one must be present — a missing name is a broken consumer.
      const missing = CONSUMED_PRIMITIVES.filter((name) => mod[name] === undefined);

      expect(missing).toEqual([]);
    });

    it("exports them as renderable values, not types erased at build time", () => {
      // Given a `export type { Button }` would satisfy the check above at the type
      // level while leaving nothing at runtime,
      // When we inspect each export,
      // Then every one must be a function or object (React component / namespace).
      const notRenderable = CONSUMED_PRIMITIVES.filter((name) => {
        const value = mod[name];
        return typeof value !== "function" && typeof value !== "object";
      });

      expect(notRenderable).toEqual([]);
    });
  },
);
