/**
 * A deliberately small cascade resolver for asserting which utility wins on an element.
 *
 * It answers one question: given the classes on an element and a viewport width, which
 * declaration of a property applies? It models what decides that between Tailwind
 * utilities: cascade layer order (by first appearance, unlayered last), `@media` width
 * conditions, and source order. Every selector it matches is a single class, so
 * specificity is equal by construction and never needs computing.
 *
 * What it does not model, it refuses rather than guesses: an `!important` declaration or a
 * nested layer throws, because answering without them would return a confident wrong value.
 * Rules whose selector is anything other than one class (descendants, pseudo-classes,
 * attribute selectors) are not matched at all, which is correct for the bare utilities and
 * breakpoint variants this is used for. Media features other than width never match.
 */
import postcss, { type AtRule, type ChildNode, type Container, type Declaration } from "postcss";

interface Query {
  /** The classes on the element, as written in markup (`md:flex`, not `md\:flex`). */
  classes: readonly string[];
  /** The property to resolve, e.g. `display`. */
  property: string;
  /** Viewport width in CSS pixels. */
  viewportWidth: number;
}

const ROOT_FONT_SIZE_PX = 16;

/** CSS-escape a class name the way Tailwind emits it in a selector. */
function selectorForClass(cls: string): string {
  return `.${cls.replace(/[^a-zA-Z0-9_-]/g, (ch) => `\\${ch}`)}`;
}

function toPx(value: string): number {
  const match = value.trim().match(/^(-?[\d.]+)(px|rem|em)?$/);
  if (!match) throw new Error(`css-cascade: unsupported length "${value}"`);
  const amount = Number(match[1]);
  return match[2] === "rem" || match[2] === "em" ? amount * ROOT_FONT_SIZE_PX : amount;
}

/** Evaluate a `@media` prelude against a viewport width. Unknown features never match. */
function mediaMatches(params: string, width: number): boolean {
  return params.split(",").some((query) => {
    let text = query.trim();
    let negated = false;
    if (text.startsWith("not ")) {
      negated = true;
      text = text.slice(4).replace(/^all\s+and\s+/, "");
    }
    const features = text.split(/\s+and\s+/).map((f) => f.trim());
    const result = features.every((feature) => {
      const inner = feature.replace(/^\(/, "").replace(/\)$/, "").trim();
      let m = inner.match(/^(min|max)-width\s*:\s*(.+)$/);
      if (m) return m[1] === "min" ? width >= toPx(m[2] as string) : width <= toPx(m[2] as string);
      m = inner.match(/^width\s*(>=|<=|>|<)\s*(.+)$/);
      if (m) {
        const limit = toPx(m[2] as string);
        if (m[1] === ">=") return width >= limit;
        if (m[1] === "<=") return width <= limit;
        if (m[1] === ">") return width > limit;
        return width < limit;
      }
      return false;
    });
    return negated ? !result : result;
  });
}

interface Candidate {
  value: string;
  /** Rank of the layer, or Infinity for unlayered (unlayered normal declarations win). */
  layerRank: number;
  order: number;
}

/**
 * The value the cascade gives `property` on an element with `classes`, or `undefined` when
 * no rule sets it.
 */
export function resolveProperty(css: string, query: Query): string | undefined {
  const root = postcss.parse(css);
  const layerOrder: string[] = [];
  const registerLayer = (name: string): void => {
    if (name.includes(".")) throw new Error(`css-cascade: nested layer "${name}" unsupported`);
    if (!layerOrder.includes(name)) layerOrder.push(name);
  };

  // Layer order is fixed at first appearance, statement or block, in document order.
  root.walkAtRules("layer", (rule) => {
    for (const name of rule.params.split(",")) {
      const trimmed = name.trim();
      if (trimmed) registerLayer(trimmed);
    }
  });

  const wanted = new Set(query.classes.map(selectorForClass));
  const candidates: Candidate[] = [];
  let order = 0;

  root.walkDecls(query.property, (decl: Declaration) => {
    order += 1;
    let layer: string | undefined;
    let applies = true;
    for (let node: Container | undefined = decl.parent; node && node.type !== "root"; ) {
      if (node.type === "rule") {
        const selectors = (node as unknown as { selectors: string[] }).selectors;
        if (!selectors.some((s) => wanted.has(s.trim()))) applies = false;
      } else if (node.type === "atrule") {
        const at = node as AtRule;
        if (at.name === "layer") {
          if (layer !== undefined) throw new Error("css-cascade: nested layer blocks unsupported");
          layer = at.params.trim();
        } else if (at.name === "media") {
          if (!mediaMatches(at.params, query.viewportWidth)) applies = false;
        } else if (at.name !== "supports") {
          applies = false;
        }
      }
      node = (node as ChildNode).parent as Container | undefined;
    }
    if (!applies) return;
    if (decl.important) throw new Error("css-cascade: !important declarations unsupported");
    candidates.push({
      value: decl.value,
      layerRank: layer === undefined ? Number.POSITIVE_INFINITY : layerOrder.indexOf(layer),
      order,
    });
  });

  candidates.sort((a, b) => a.layerRank - b.layerRank || a.order - b.order);
  return candidates.at(-1)?.value;
}
