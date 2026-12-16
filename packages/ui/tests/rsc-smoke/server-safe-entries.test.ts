/**
 * A server component may import any entry that does not start with `"use client"`.
 * React's `react-server` build has no `createContext` and no state or effect hooks, so
 * every module such an entry loads, up to the next `"use client"` boundary, must stay
 * free of them. Otherwise a Next.js build fails while it collects page data.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { assertDistPresent } from "../support/dist-gate.js";

const DIST = join(process.cwd(), "dist");
const hasDist = existsSync(DIST);
assertDistPresent(hasDist, "dist/");

const CLIENT_ONLY_API =
  /\b(createContext|useState|useEffect|useLayoutEffect|useReducer|useRef|useContext|useImperativeHandle|useSyncExternalStore|useTransition|useOptimistic|useActionState)\b/;

// The package root inlines hooks such as `useAgentStream` and `useI18n`, which only run
// when a client component calls them. What it must never do is call `createContext` while
// it loads.
const ROOT_ENTRY = join(DIST, "index.js");
const CREATES_CONTEXT_ON_LOAD = /^(?:var|let|const)\s+\w+\s*=\s*createContext\s*\(/m;

function isClientBoundary(source: string): boolean {
  return /^["']use client["']/.test(source);
}

function relativeImports(file: string, source: string): string[] {
  const specifiers = [
    ...source.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+['"](\.{1,2}\/[^'"]+)['"]/g),
    ...source.matchAll(/(?:^|\n)\s*import\s+['"](\.{1,2}\/[^'"]+)['"]/g),
  ].map((match) => match[1] as string);
  return specifiers.map((specifier) => resolve(dirname(file), specifier));
}

/** Modules a server entry runs before reaching a client boundary, with the client-only API each one uses. */
function serverReachableClientApi(entry: string): string[] {
  const offenders: string[] = [];
  const seen = new Set<string>();
  const stack = [entry];
  while (stack.length > 0) {
    const file = stack.pop() as string;
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    if (file !== entry && isClientBoundary(source)) continue;
    const hit =
      file === ROOT_ENTRY ? source.match(CREATES_CONTEXT_ON_LOAD) : source.match(CLIENT_ONLY_API);
    if (hit) offenders.push(`${file.slice(DIST.length + 1)} uses ${hit[1] ?? "createContext"}`);
    stack.push(...relativeImports(file, source));
  }
  return offenders;
}

/** Every JavaScript entry the package exports that does not open with the directive. */
function serverEntries(): string[] {
  const manifest = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as {
    exports: Record<string, string | { import?: string }>;
  };
  const entries = Object.values(manifest.exports)
    .map((target) => (typeof target === "string" ? target : target.import))
    .filter((target): target is string => typeof target === "string" && target.endsWith(".js"))
    .map((target) => join(process.cwd(), target));
  return entries.filter(
    (entry) => existsSync(entry) && !isClientBoundary(readFileSync(entry, "utf8")),
  );
}

describe.skipIf(!hasDist)(
  "RSC: entries without the directive are safe in a server component",
  () => {
    it("no server entry reaches createContext or a client hook before a use client boundary", () => {
      const offenders = serverEntries().flatMap((entry) =>
        serverReachableClientApi(entry).map(
          (detail) => `${entry.slice(DIST.length + 1)}: ${detail}`,
        ),
      );
      expect(offenders).toEqual([]);
    });

    it("the agent-streaming entry is a client boundary", () => {
      expect(
        isClientBoundary(readFileSync(join(DIST, "primitives/agent-streaming/index.js"), "utf8")),
      ).toBe(true);
    });
  },
);
