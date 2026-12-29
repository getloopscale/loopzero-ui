/**
 * Turns one example of a demo file into code a reader can paste: only the declarations and imports
 * the example uses, with the kit's own files imported from the published package.
 */
export function exampleCode(source: string, component: string, example: string): string {
  const statements = splitStatements(source);
  const imports = statements.filter((text) => /^import\b/m.test(firstCode(text)));
  const declarations = statements.filter((text) => declaredName(text));
  const kept = new Set(declarations.filter((text) => declaredName(text) === example));
  if (kept.size === 0) throw new Error(`No example called ${example} in ${component}`);

  // A kept declaration can use another one, so this repeats until nothing new is found.
  for (let before = 0; before !== kept.size; ) {
    before = kept.size;
    const code = [...kept].join("\n");
    for (const text of declarations) if (mentions(code, declaredName(text))) kept.add(text);
  }

  const body = declarations
    .filter((text) => kept.has(text))
    .map((text) => text.replace(/^(export const \w+): Story\b/m, "$1"))
    .join("\n\n")
    .replace(/^export const Default\b/m, "export const Example");
  const head = imports.flatMap((text) => rewriteImport(text, component, body)).join("\n");
  return `${head ? `${head}\n\n` : ""}${body}\n`;
}

/** Top-level statements, each with the comment above it. The source is formatted, so they start at column 0. */
function splitStatements(source: string): string[] {
  const statements: string[] = [];
  let current: string[] = [];
  let inTemplate = false;
  for (const line of source.split("\n")) {
    if (/^\s*(\/\/|\{\/\*) biome-ignore/.test(line)) continue;
    const starts = !inTemplate && /^[a-z/]/.test(line);
    if (starts && firstCode(current.join("\n"))) {
      statements.push(current.join("\n").trim());
      current = [];
    }
    current.push(line);
    const ticks = line.replace(/\\`/g, "").split("`").length - 1;
    if (ticks % 2 === 1) inTemplate = !inTemplate;
  }
  statements.push(current.join("\n").trim());
  return statements;
}

const firstCode = (text: string) =>
  text.replace(/^\s*(\/\*[\s\S]*?\*\/|\/\/.*\n?)\s*/g, "").trimStart();

const declaredName = (text: string) =>
  /^(?:export )?(?:async )?(?:const|let|function|type|interface|class) (\w+)/.exec(
    firstCode(text),
  )?.[1];

/** Whether the code uses the name. A prop, an object key and a quoted text can share it by chance. */
const mentions = (code: string, name: string | undefined) =>
  name !== undefined &&
  new RegExp(`(?<!\\w|(?<!\\.\\.)\\.)${name}(?!\\w|=[{"]|\\??:)`).test(
    code.replace(/"[^"\n]*"/g, '""'),
  );

function rewriteImport(text: string, component: string, body: string): string[] {
  const parts = /^import (type )?([\s\S]*?) from "([^"]+)";/.exec(firstCode(text));
  if (!parts) return [];
  const [, onlyTypes = "", names = "", from = ""] = parts;
  if (from === "@ladle/react") return [];
  const list = /\{([\s\S]*)\}/.exec(names)?.[1];
  if (list === undefined) return mentions(body, names) ? [`import ${names} from "${from}";`] : [];
  const used = list
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name && mentions(body, name.split(/\s+/).at(-1)));
  if (used.length === 0) return [];
  const target = publishedPath(from, component);
  const line = `import ${onlyTypes}{ ${used.join(", ")} } from "${target}";`;
  if (line.length <= 100) return [line];
  return [
    `import ${onlyTypes}{\n${used.map((name) => `  ${name},`).join("\n")}\n} from "${target}";`,
  ];
}

function publishedPath(from: string, component: string): string {
  if (!from.startsWith(".")) return from;
  if (from.startsWith("./")) return `loopzero-ui/${component}`;
  if (from.includes("/lib/bot-face/")) return "loopzero-ui/bot-face";
  if (from.includes("/types/")) return "loopzero-ui";
  return `loopzero-ui/${from.split("/").at(-2)}`;
}
