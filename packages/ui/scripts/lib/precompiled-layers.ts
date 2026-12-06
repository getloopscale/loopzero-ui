/**
 * Place the precompiled utilities so they share one cascade with the app's own Tailwind build.
 *
 * `dist/components.css` is a second Tailwind build, chained after the app's. Inside one build
 * Tailwind orders base utilities before variants, so `hidden md:flex` works. Two builds
 * concatenated in the same `@layer utilities` lose that: every library rule comes after every
 * app rule, and the library's `.inline-flex` beats an app's `md:hidden` at every width.
 *
 * Moving the whole sheet below the app's utilities fixes that and breaks the reverse: a
 * library component rendering `hidden md:flex` stays hidden once the app emits its own
 * `.hidden`. So the sheet is split. Base utilities, the ones without a variant, go to
 * `@layer components`, below anything the app emits. Variants stay in `@layer utilities`,
 * after the app's base utilities. That rebuilds Tailwind's base-before-variant order across
 * the two builds:
 *
 *   components: library base   <   utilities: app base, app variants, library variants
 *
 * Relative order inside each group is kept, so the library's own cascade does not change.
 */
import postcss, { type AtRule, type ChildNode, type Rule } from "postcss";

/** Undo CSS escapes in a class name: `md\:flex` → `md:flex`, `\32 xl` → `2xl`. */
function unescapeClass(escaped: string): string {
  return escaped
    .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/\\(.)/g, "$1");
}

const CLASS_IN_SELECTOR = /\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[\w-])+)/g;

/**
 * True when a Tailwind candidate carries a variant: a `:` outside brackets and parentheses.
 * `md:flex` and `data-[state=open]:flex` do; `[mask-type:luminance]` does not.
 */
export function candidateHasVariant(candidate: string): boolean {
  let depth = 0;
  for (const ch of candidate) {
    if (ch === "[" || ch === "(") depth += 1;
    else if (ch === "]" || ch === ")") depth -= 1;
    else if (ch === ":" && depth === 0) return true;
  }
  return false;
}

/** True when any class in this single selector is a variant utility. */
function selectorIsVariant(selector: string): boolean {
  for (const match of selector.matchAll(CLASS_IN_SELECTOR)) {
    if (candidateHasVariant(unescapeClass(match[1] as string))) return true;
  }
  return false;
}

/**
 * Split a node of the utilities layer into its base part and its variant part. A rule whose
 * selector list mixes both (the minifier merges rules with equal declarations) is cloned
 * once per side. An at-rule wrapper (`@media`, `@supports`) is split by its children.
 */
function splitNode(node: ChildNode): { base?: ChildNode; variant?: ChildNode } {
  if (node.type === "rule") {
    const rule = node as Rule;
    const base = rule.selectors.filter((s) => !selectorIsVariant(s));
    const variant = rule.selectors.filter((s) => selectorIsVariant(s));
    if (variant.length === 0) return { base: rule };
    if (base.length === 0) return { variant: rule };
    return {
      base: rule.clone({ selectors: base }),
      variant: rule.clone({ selectors: variant }),
    };
  }
  if (node.type === "atrule" && (node as AtRule).nodes) {
    const at = node as AtRule;
    const baseChildren: ChildNode[] = [];
    const variantChildren: ChildNode[] = [];
    for (const child of at.nodes ?? []) {
      const part = splitNode(child);
      if (part.base) baseChildren.push(part.base);
      if (part.variant) variantChildren.push(part.variant);
    }
    const wrap = (children: ChildNode[]): AtRule | undefined => {
      if (children.length === 0) return undefined;
      const copy = at.clone({ nodes: [] });
      copy.append(children.map((c) => c.clone()));
      return copy;
    };
    return { base: wrap(baseChildren), variant: wrap(variantChildren) };
  }
  // Comments and anything without a selector stay where they were.
  return { variant: node };
}

/**
 * Move every base utility of each top-level `@layer utilities` block into a
 * `@layer components` block placed just before it. Idempotent.
 */
export function moveBaseUtilitiesBelowApp(css: string): string {
  const root = postcss.parse(css);
  for (const node of [...root.nodes]) {
    if (node.type !== "atrule" || node.name !== "layer" || node.params.trim() !== "utilities") {
      continue;
    }
    if (!node.nodes) continue;
    const base: ChildNode[] = [];
    const variant: ChildNode[] = [];
    for (const child of node.nodes) {
      const part = splitNode(child);
      if (part.base) base.push(part.base.clone());
      if (part.variant) variant.push(part.variant.clone());
    }
    if (base.length > 0) {
      const components = postcss.atRule({ name: "layer", params: "components" });
      components.append(base);
      node.before(components);
    }
    if (variant.length > 0) {
      node.removeAll();
      node.append(variant);
    } else {
      node.remove();
    }
  }
  return root.toString();
}
