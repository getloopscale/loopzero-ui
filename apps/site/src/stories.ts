import registry from "@registry/index.json";
import type { ComponentType } from "react";

type Demos = Record<string, ComponentType>;

const ROOT = "../../../packages/ui/src/";
const files = import.meta.glob<Record<string, unknown>>([
  "../../../packages/ui/src/components/**/*.stories.tsx",
  "../../../packages/ui/src/screens/*.stories.tsx",
]);

/** The demos of one file, by export name. `path` is relative to the kit's source, no extension. */
export async function loadDemos(path: string): Promise<Demos> {
  const load = files[`${ROOT}${path}.stories.tsx`];
  if (!load) throw new Error(`No demo at ${path}`);
  const module = await load();
  return Object.fromEntries(
    Object.entries(module).filter(
      ([name, value]) => name !== "default" && typeof value === "function",
    ),
  ) as Demos;
}

const sources = import.meta.glob<string>("../../../packages/ui/src/components/**/*.stories.tsx", {
  query: "?raw",
  import: "default",
});

export async function loadSource(path: string): Promise<string> {
  const load = sources[`${ROOT}${path}.stories.tsx`];
  if (!load) throw new Error(`No demo at ${path}`);
  return load();
}

const EDGE_CASE = /fail|empty|error|long|loading|disabled|unknown|without|other/i;
const rank = (name: string) => (name === "Default" ? 0 : EDGE_CASE.test(name) ? 2 : 1);

/** The everyday example opens first and the edge cases come last. */
export const demoNames = (demos: Demos) => Object.keys(demos).sort((a, b) => rank(a) - rank(b));

export const readableName = (name: string) => {
  const words = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export interface CatalogItem {
  name: string;
  title: string;
  description: string;
  path: string;
}

const pathByName = new Map(
  Object.keys(files).map((file) => {
    const path = file.slice(ROOT.length, -".stories.tsx".length);
    return [path.slice(path.lastIndexOf("/") + 1), path] as const;
  }),
);

/** Every component of the registry that has a demo to show. */
export const catalog: CatalogItem[] = registry.items.flatMap((item) => {
  const path = pathByName.get(item.name);
  if (!path || !/:(ui|block)$/.test(item.type)) return [];
  return [{ name: item.name, title: item.title, description: item.description, path }];
});
