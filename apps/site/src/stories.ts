import registry from "@registry/index.json";
import type { ComponentType } from "react";
import { SUBJECTS } from "./subjects";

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
  subject: string;
  /** Its address on this site. */
  page: string;
  /** Its page in the docs, when it has one. */
  docs: string | undefined;
  /** Its folder on GitHub. */
  code: string;
}

export interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

/** A component such as `Dialog`, or a part of one such as `Dialog.Content`. */
export interface ComponentPart {
  name: string;
  props: ComponentProp[];
}

const DOCS = "https://docs.getloopscale.com/loopzero/ui";
const CODE = "https://github.com/getloopscale/loopzero-ui/tree/main/packages/ui/src";

const pathByName = new Map(
  Object.keys(files).map((file) => {
    const path = file.slice(ROOT.length, -".stories.tsx".length);
    return [path.slice(path.lastIndexOf("/") + 1), path] as const;
  }),
);

const itemByName = new Map(registry.items.map((item) => [item.name, item]));

/** Every component of the registry that has a demo to show, in the order of the list. */
export const catalog: CatalogItem[] = SUBJECTS.flatMap(
  ({ title: subject, documented, undocumented }) =>
    [...documented, ...undocumented].sort().map((name) => {
      const item = itemByName.get(name);
      const path = pathByName.get(name);
      if (!item || !path)
        throw new Error(`${name} is under ${subject} and is not a component with a demo`);
      return {
        name,
        title: item.title,
        description: item.description,
        path,
        subject,
        page: `/components/${name}/`,
        docs: documented.includes(name) ? `${DOCS}/${name}/` : undefined,
        code: `${CODE}/${path.slice(0, path.lastIndexOf("/"))}`,
      };
    }),
);

/** Components with a demo that are under no subject, so the list would leave them out. */
export const unlisted: string[] = registry.items
  .filter((item) => /:(ui|block)$/.test(item.type) && pathByName.has(item.name))
  .map((item) => item.name)
  .filter((name) => !catalog.some((entry) => entry.name === name));

/** The components whose subject, name or description has every word of the text. */
export function search(text: string): CatalogItem[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter((item) => {
    const about = `${item.subject} ${item.name} ${item.title} ${item.description}`.toLowerCase();
    return words.every((word) => about.includes(word));
  });
}
