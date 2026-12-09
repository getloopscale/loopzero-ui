#!/usr/bin/env node
/**
 * Codemod: point imports of the generic primitives at `loopzero-ui` instead of `@getloopscale/ui`.
 * Usage: node node_modules/loopzero-ui/codemod/primitives-to-loopzero-ui.mjs <file...>
 *
 * `loopzero-ui` carries the buttons, inputs, dialogs, menus, navigation and data display that it
 * used to take from `@getloopscale/ui`, with the same names and props. This rewrites an import of
 * those names and leaves every other name of the kit (cloud-ops components, for instance) at the
 * kit, splitting a mixed import in two.
 *
 *   - The trailing `;` is optional, so a project formatted without semicolons is migrated too.
 *   - `import type { … }` is matched, since the moved names include prop types.
 *   - The quote character and the semicolon are kept as the file had them.
 *
 * Limits: this is a regular expression, not a parser. It rewrites a matching import inside a
 * comment or a template literal, and it does not handle `import * as`, default imports or
 * `export … from`. Run it on a clean tree and read the diff.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The names `loopzero-ui` exports that `@getloopscale/ui` 0.38.0 exported under the same name. */
export const MOVED = new Set([
  "EmptyState",
  "Pagination",
  "PaginationProps",
  "Skeleton",
  "Table",
  "TableCellProps",
  "TableHeaderCellProps",
  "TableProps",
  "computePageRange",
  "Alert",
  "AlertIntent",
  "AlertProps",
  "Badge",
  "BadgeProps",
  "Button",
  "ButtonProps",
  "Card",
  "Checkbox",
  "CodeBlock",
  "CodeBlockProps",
  "CopyButton",
  "CopyButtonProps",
  "DataTable",
  "DataTableColumn",
  "DataTableProps",
  "DataTableSort",
  "DataTableVirtualizedOptions",
  "Dialog",
  "DropdownMenu",
  "FormField",
  "Input",
  "InputProps",
  "Label",
  "Progress",
  "ProgressProps",
  "RadioGroup",
  "Select",
  "Sheet",
  "Sidebar",
  "Switch",
  "TaskHeader",
  "Textarea",
  "TextareaProps",
  "Toast",
  "ToastVariant",
  "Toaster",
  "Tooltip",
  "TopNav",
  "badgeVariants",
  "buttonVariants",
  "sheetVariants",
  "useToast",
]);

const KIT = "@getloopscale/ui";
const TARGET = "loopzero-ui";

/** The source with the moved names imported from `loopzero-ui`. */
export function migrate(source) {
  //   1: `type ` when present   2: the names   3: the quote char   4: the `;` when present
  return source.replace(
    /import\s+(type\s+)?\{([^}]*)\}\s*from\s*(["'])@getloopscale\/ui\3(;?)/g,
    (_match, typePrefix, names, quote, semi) => {
      const list = names
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const key = (n) =>
        n
          .replace(/^type\s+/, "")
          .split(/\s+as\s+/)[0]
          .trim();
      const stay = list.filter((n) => !MOVED.has(key(n)));
      const move = list.filter((n) => MOVED.has(key(n)));
      const head = `import ${typePrefix ?? ""}`;
      const out = [];
      if (stay.length) out.push(`${head}{ ${stay.join(", ")} } from ${quote}${KIT}${quote}${semi}`);
      if (move.length)
        out.push(`${head}{ ${move.join(", ")} } from ${quote}${TARGET}${quote}${semi}`);
      return out.join("\n");
    },
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2);
  const changed = [];
  for (const file of files) {
    const before = readFileSync(file, "utf8");
    const after = migrate(before);
    // Only write what changed, so untouched files keep their mtime and build caches.
    if (after !== before) {
      writeFileSync(file, after);
      changed.push(file);
    }
  }
  console.log(`codemod changed ${changed.length} of ${files.length} file(s) inspected`);
  for (const file of changed) console.log(`  ${file}`);
  if (files.length > 0 && changed.length === 0) {
    console.log(
      `\nNothing matched. If you expected changes, check that the imports name \`${KIT}\` and that the symbols are in this codemod's MOVED set.`,
    );
  }
}
