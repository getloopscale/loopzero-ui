import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createMarkdownBlocks, renderMarkdownBlocks } from "./blocks.js";
import {
  type loadedMarkdownPackages,
  loadMarkdownPackages,
  parseBody,
  renderTree,
} from "./parser.js";

let packages: NonNullable<ReturnType<typeof loadedMarkdownPackages>>;
beforeAll(async () => {
  packages = await loadMarkdownPackages();
});

const DOCUMENT = [
  "# Title",
  "First paragraph with [a link][ref], **bold** and `code`.",
  "Setext heading\n---",
  "- one\n- two\n\n  still two\n\n- three",
  "```ts\nconst a = 1;\n\n# not a heading\n- not a list\n```",
  "| a | b |\n| - | - |\n| 1 | 2 |",
  "> quote\nlazy line",
  "Text\n***bold italic*** after a break",
  "    indented code\n\n    more of it",
  "1. x\n2. y",
  "***",
  "Last paragraph.\n\n[ref]: https://example.com",
].join("\n\n");

const html = (source: string, isStreaming: boolean, blocks = createMarkdownBlocks()) =>
  renderToStaticMarkup(renderMarkdownBlocks(packages, blocks, source, { isStreaming }));
const whole = (source: string) =>
  renderToStaticMarkup(renderTree(packages, parseBody(packages, source), {}));

describe("renderMarkdownBlocks", () => {
  it("renders a finished document as the whole-document parse does", () => {
    expect(html(DOCUMENT, false)).toBe(whole(DOCUMENT));
  });

  it("ends in the same place however the text was cut on its way", () => {
    for (const step of [1, 3, 7, 40]) {
      const blocks = createMarkdownBlocks();
      for (let i = step; i < DOCUMENT.length; i += step) {
        renderMarkdownBlocks(packages, blocks, DOCUMENT.slice(0, i), { isStreaming: true });
      }
      expect(html(DOCUMENT, false, blocks)).toBe(whole(DOCUMENT));
    }
  });

  it("shows every prefix as a fresh parse of that prefix would", () => {
    const blocks = createMarkdownBlocks();
    for (let i = 1; i <= DOCUMENT.length; i++) {
      const prefix = DOCUMENT.slice(0, i);
      expect([i, html(prefix, true, blocks)]).toEqual([i, html(prefix, true)]);
    }
  });

  it("shows a text that grows without streaming as the whole-document parse does", () => {
    const blocks = createMarkdownBlocks();
    for (let i = 1; i <= DOCUMENT.length; i++) {
      const prefix = DOCUMENT.slice(0, i);
      expect([i, html(prefix, false, blocks)]).toEqual([i, whole(prefix)]);
    }
  });

  it("goes on from a finished text, streaming or not", () => {
    const blocks = createMarkdownBlocks();
    for (let i = 1; i <= DOCUMENT.length; i++) {
      const prefix = DOCUMENT.slice(0, i);
      const isStreaming = i % 3 !== 0;
      expect([i, html(prefix, isStreaming, blocks)]).toEqual([i, html(prefix, isStreaming)]);
    }
  });

  it("does not parse a closed block again", () => {
    const paragraph = "A paragraph of some length, with **bold** text in it.\n\n";
    const parsed: number[] = [];
    const counting = {
      ...packages,
      fromMarkdown: ((source: string, options: never) => {
        parsed.push(source.length);
        return packages.fromMarkdown(source, options);
      }) as typeof packages.fromMarkdown,
    };
    const blocks = createMarkdownBlocks();
    const source = paragraph.repeat(60);
    for (let i = 20; i <= source.length; i += 20) {
      renderMarkdownBlocks(counting, blocks, source.slice(0, i), { isStreaming: true });
    }
    expect(Math.max(...parsed)).toBeLessThan(paragraph.length * 4);
  });

  it("keeps the element of a closed block, so React skips it", () => {
    const blocks = createMarkdownBlocks();
    const first = renderMarkdownBlocks(packages, blocks, "One.\n\nTwo.\n\nThr", {
      isStreaming: true,
    });
    const next = renderMarkdownBlocks(packages, blocks, "One.\n\nTwo.\n\nThree", {
      isStreaming: true,
    });
    expect(next[0]).toBe(first[0]);
  });

  it("resolves a link once its definition arrives", () => {
    const blocks = createMarkdownBlocks();
    const text = "See [docs].\n\nMore.\n\n";
    expect(html(text, true, blocks)).not.toContain("<a");
    expect(html(`${text}[docs]: https://example.com\n\nEnd\n`, true, blocks)).toContain(
      '<a href="https://example.com">docs</a>',
    );
  });

  it("numbers footnotes across blocks", () => {
    const source = "One[^a].\n\nTwo[^b].\n\n[^a]: First\n[^b]: Second";
    expect(html(source, false)).toBe(whole(source));
  });

  it("starts over when the text is replaced", () => {
    const blocks = createMarkdownBlocks();
    html("One.\n\nTwo.\n\nThree.", true, blocks);
    expect(html("Other.\n\nText.", false, blocks)).toBe(whole("Other.\n\nText."));
  });

  it("starts over when the renderers change", () => {
    const blocks = createMarkdownBlocks();
    const Custom = vi.fn(() => <b>custom</b>);
    renderMarkdownBlocks(packages, blocks, "One.\n\nTwo.", { isStreaming: false });
    const out = renderMarkdownBlocks(packages, blocks, "One.\n\nTwo.", {
      isStreaming: false,
      components: { p: Custom },
    });
    expect(renderToStaticMarkup(out)).toContain("<b>custom</b>");
  });
});
