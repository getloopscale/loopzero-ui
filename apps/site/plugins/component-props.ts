import { dirname, join } from "node:path";
import type { Declaration } from "typescript/ast";
import { isPropertySignatureDeclaration } from "typescript/ast/is";
import {
  API,
  type NodeHandle,
  type Project,
  SymbolFlags,
  type Type,
  type Symbol as TypeSymbol,
} from "typescript/async";
import type { Plugin } from "vite";
import type { CatalogItem, ComponentPart, ComponentProp } from "../src/stories";

const KIT = "/packages/ui/src/";
const REACT = /\/@types\/react\/|\/typescript\/|\/lib\.[a-z.]+\.d\.ts/;
const COMPONENT_NAME = /^[A-Z][a-z]/;
/** The compiler puts parentheses around a function that may be left out. */
const WRAPPED_FUNCTION = /^\((\([^()]*\) => [^()|]+)\)$/;
const COMMENT = /\/\*[\s\S]*?\*\//g;

/** Puts the props in the page's HTML file, where the page's script finds them. */
export const partsScript = (parts: ComponentPart[]) =>
  `<script type="application/json" id="component-props">${JSON.stringify(parts).replaceAll("<", "\\u003c")}</script>`;

/** The development server's half of what the build does in `static-pages.ts`. */
export function propsInDevelopment(kit: string): Plugin {
  return {
    name: "component-props",
    apply: "serve",
    transformIndexHtml: {
      order: "pre",
      async handler(html, { originalUrl, server }) {
        if (!server) return html;
        const { catalog } = (await server.ssrLoadModule(
          "/src/stories.ts",
        )) as typeof import("../src/stories");
        const item = catalog.find(({ page }) => originalUrl?.startsWith(page));
        const parts = item && (await readProps(kit, [item])).get(item.name);
        return html.replace("<!--page-props-->", () => partsScript(parts ?? []));
      },
    },
  };
}

/** The props of each component and of its parts, read from the types of the kit's source. */
export async function readProps(
  kit: string,
  items: CatalogItem[],
): Promise<Map<string, ComponentPart[]>> {
  const api = new API({ cwd: kit });
  try {
    const { options } = await api.parseConfigFile(join(kit, "tsconfig.json"));
    const entry = (item: CatalogItem) => join(kit, "src", dirname(item.path), "index.ts");
    const program = await api.createProgram(items.map(entry), options);
    const project = program.getProject();
    const parts = await Promise.all(items.map((item) => partsOf(project, entry(item), item)));
    return new Map(items.map((item, index) => [item.name, parts[index] ?? []]));
  } finally {
    await api.close();
  }
}

async function partsOf(
  project: Project,
  file: string,
  item: CatalogItem,
): Promise<ComponentPart[]> {
  const { program, checker } = project;
  const source = await program.getSourceFile(file);
  const module = source && (await checker.getSymbolAtLocation(source));
  if (!module) throw new Error(`${file} is not a module`);
  const exported = await checker.getExportsOfModule(module);
  const wanted = item.name.replaceAll("-", "");
  const root = exported.find((one) => one.name.toLowerCase() === wanted);
  // Resizable has no component of its own name, only its parts.
  const symbols = root
    ? [root]
    : exported.filter((one) => one.name.toLowerCase().startsWith(wanted));
  if (symbols.length === 0) throw new Error(`${file} exports no component named ${item.name}`);
  const found = await Promise.all(
    symbols.map(async (symbol) => {
      const type = await checker.getTypeOfSymbol(symbol);
      const members = (await type.getProperties()).filter(({ name }) => COMPONENT_NAME.test(name));
      const types = await checker.getTypeOfSymbol(members);
      return Promise.all([
        partOf(project, symbol.name, type),
        ...members.map((member, index) =>
          partOf(project, `${symbol.name}.${member.name}`, types[index]),
        ),
      ]);
    }),
  );
  return found.flat().filter((part) => part !== undefined);
}

async function partOf(
  project: Project,
  name: string,
  type: Type | undefined,
): Promise<ComponentPart | undefined> {
  const [signature] = (await type?.getCallSignatures()) ?? [];
  const [props] = (await signature?.getParameters()) ?? [];
  if (!props) return undefined;
  return { name, props: await propsOf(project, await project.checker.getTypeOfSymbol(props)) };
}

/** The component's props, without the attributes that every HTML element takes. */
async function propsOf(project: Project, type: Type): Promise<ComponentProp[]> {
  const variants = type.isUnionType() ? await type.getTypes() : [type];
  const symbols = (await Promise.all(variants.map((variant) => variant.getProperties()))).flat();
  const own = symbols.filter(({ declarations }) => declarations.some(isOwn));
  const props = await Promise.all(
    [...new Set(own.map(({ name }) => name))].map(async (name) => {
      const same = own.filter((prop) => prop.name === name);
      const types = await Promise.all(same.map((prop) => textOf(project, prop)));
      const descriptions = await Promise.all(
        same.map((prop) => prop.getDocumentationComment(project.checker)),
      );
      return {
        name,
        // `never` is how a variant refuses a prop that belongs to another.
        type: [...new Set(types)].filter((text) => text !== "never").join(" | "),
        // A prop that only some variants ask for is not required of every one.
        required:
          same.length === variants.length &&
          same.every(({ flags }) => !(flags & SymbolFlags.Optional)),
        description: oneLine(descriptions.find(Boolean) ?? ""),
      };
    }),
  );
  return props.sort((a, b) => Number(b.required) - Number(a.required));
}

const isOwn = ({ path }: NodeHandle<Declaration>) => !REACT.test(path);

/** The type as the kit wrote it, or as the compiler sees it when it was inferred or comes from a library. */
async function textOf({ checker }: Project, prop: TypeSymbol): Promise<string> {
  const declared = prop.declarations.find(isOwn);
  const declaration = declared?.path.includes(KIT) ? await declared.resolve() : undefined;
  const written =
    declaration && isPropertySignatureDeclaration(declaration)
      ? declaration.type?.getText()
      : undefined;
  const text = written ?? (await checker.typeToString(await checker.getTypeOfSymbol(prop)));
  return oneLine(text.replace(COMMENT, ""))
    .replace(/( \| (null|undefined))+$/, "")
    .replace(WRAPPED_FUNCTION, "$1");
}

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
