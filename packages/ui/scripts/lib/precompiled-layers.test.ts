import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { candidateHasVariant, moveBaseUtilitiesBelowApp } from "./precompiled-layers.js";

/** Selectors of every rule under each top-level layer block, in order. */
function selectorsByLayer(css: string): Array<[string, string[]]> {
  const blocks: Array<[string, string[]]> = [];
  for (const node of postcss.parse(css).nodes) {
    if (node.type !== "atrule" || node.name !== "layer" || !node.nodes) continue;
    const selectors: string[] = [];
    node.walkRules((rule) => {
      selectors.push(rule.selector);
    });
    blocks.push([node.params, selectors]);
  }
  return blocks;
}

describe("candidateHasVariant", () => {
  it.each([
    ["md:flex", true],
    ["data-[state=open]:flex", true],
    ["group-hover/node:opacity-100", true],
    ["hidden", false],
    ["[mask-type:luminance]", false],
    ["bg-[url(data:image/png)]", false],
  ])("%s -> %s", (candidate, expected) => {
    expect(candidateHasVariant(candidate)).toBe(expected);
  });
});

describe("moveBaseUtilitiesBelowApp", () => {
  it("moves base utilities to components and keeps variants in utilities", () => {
    const css =
      "@layer utilities{.hidden{display:none}.inline-flex{display:inline-flex}" +
      "@media (min-width:48rem){.md\\:flex{display:flex}}}";

    expect(selectorsByLayer(moveBaseUtilitiesBelowApp(css))).toEqual([
      ["components", [".hidden", ".inline-flex"]],
      ["utilities", [".md\\:flex"]],
    ]);
  });

  it("splits a merged selector list and an at-rule wrapper by side", () => {
    // The minifier merges rules with equal declarations, and @supports wraps both kinds.
    const css =
      "@layer utilities{.flex,.data-\\[open\\]\\:flex[data-open]{display:flex}" +
      "@supports (color:red){.bg-x{color:red}.hover\\:bg-x:hover{color:red}}}";

    expect(selectorsByLayer(moveBaseUtilitiesBelowApp(css))).toEqual([
      ["components", [".flex", ".bg-x"]],
      ["utilities", [".data-\\[open\\]\\:flex[data-open]", ".hover\\:bg-x:hover"]],
    ]);
  });

  it("keeps arbitrary values and child selectors of a base utility as base", () => {
    const css =
      "@layer utilities{.\\[mask-type\\:luminance\\]{mask-type:luminance}" +
      ":where(.space-y-2>:not(:last-child)){margin-block-start:.5rem}" +
      '[class*="w-[var(--loopscale-control-h"]{width:2rem}}';

    expect(selectorsByLayer(moveBaseUtilitiesBelowApp(css))).toEqual([
      [
        "components",
        [
          ".\\[mask-type\\:luminance\\]",
          ":where(.space-y-2>:not(:last-child))",
          '[class*="w-[var(--loopscale-control-h"]',
        ],
      ],
    ]);
  });

  it("leaves other layers alone and is idempotent", () => {
    const css =
      "@layer theme, base, components, utilities;@layer base{*{margin:0}}" +
      "@layer utilities{.p-2{padding:.5rem}.sm\\:p-4{padding:1rem}}";
    const once = moveBaseUtilitiesBelowApp(css);

    expect(moveBaseUtilitiesBelowApp(once)).toBe(once);
    expect(selectorsByLayer(once)).toEqual([
      ["base", ["*"]],
      ["components", [".p-2"]],
      ["utilities", [".sm\\:p-4"]],
    ]);
  });
});
