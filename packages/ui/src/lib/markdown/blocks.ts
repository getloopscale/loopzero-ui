import type { Root as MdastRoot, RootContent } from "mdast";
import { createElement, Fragment, type ReactElement } from "react";
import type { loadedMarkdownPackages, ParseMarkdownOptions } from "./parser.js";
import { parseBody, renderTree } from "./parser.js";
import { preprocessStreaming } from "./streaming-preprocess.js";

type Packages = NonNullable<ReturnType<typeof loadedMarkdownPackages>>;

interface ClosedBlock {
  source: string;
  element: ReactElement;
}

/** What is already parsed of one growing document. Create one per mounted `<Markdown>`. */
export interface MarkdownBlocks {
  /** The part of the source the closed blocks cover. */
  closedSource: string;
  closed: ClosedBlock[];
  /** Link definitions seen in closed blocks, as written: a link in any block may use them. */
  definitions: string[];
  /** The source of the last render that was not streaming, which closed every block, the last too. */
  finishedSource?: string;
  components?: Record<string, unknown>;
  protocols?: string;
}

export function createMarkdownBlocks(): MarkdownBlocks {
  return { closedSource: "", closed: [], definitions: [] };
}

const FOOTNOTE_DEFINITION = /^ {0,3}\[\^[^\]\s]+\]:/m;

/**
 * Render Markdown block by block, keeping the blocks that cannot change any more.
 *
 * A streamed answer only grows at its end, so a paragraph that is followed by another block is
 * final: it is parsed once and its element is reused. Each update costs the size of the open end
 * and not the size of the answer. The result is the same as parsing the whole document, except in
 * one case that is parsed whole: footnotes, which are numbered across the document.
 *
 * `blocks` is a cache. What is returned depends on the other arguments only, so a render that
 * React throws away does no harm.
 */
export function renderMarkdownBlocks(
  packages: Packages,
  blocks: MarkdownBlocks,
  source: string,
  opts: ParseMarkdownOptions,
): ReactElement[] {
  const protocols = opts.allowedProtocols?.join(",");
  const isStreaming = opts.isStreaming ?? false;
  if (
    !source.startsWith(blocks.closedSource) ||
    // An app may write a text out without `isStreaming`. What was last then may still grow.
    (blocks.finishedSource !== undefined && blocks.finishedSource !== source) ||
    blocks.components !== opts.components ||
    blocks.protocols !== protocols
  ) {
    Object.assign(blocks, createMarkdownBlocks(), {
      finishedSource: undefined,
      components: opts.components,
      protocols,
    });
  }

  if (FOOTNOTE_DEFINITION.test(source)) {
    const tree = parseBody(packages, preprocessStreaming(source, isStreaming));
    return [createElement(Fragment, { key: "document" }, renderTree(packages, tree, opts))];
  }

  let open = source.slice(blocks.closedSource.length);
  let { nodes, definitions } = parseOpen(packages, blocks.definitions, open);
  const closing = isStreaming ? nodes.slice(0, countClosed(nodes, open)) : nodes;
  const added = closing.flatMap((node) => definitionsIn(node.node, node.source));
  if (added.length > 0) {
    blocks.definitions.push(...added);
    // A bracket that was plain text may now be a link.
    blocks.closed = blocks.closed.map((block, index) =>
      block.source.includes("[") ? renderBlock(packages, blocks, block.source, index, opts) : block,
    );
  }
  for (const { node, source: blockSource } of closing) {
    if (node.type === "definition") continue;
    const index = blocks.closed.length;
    blocks.closed.push(
      added.length > 0 && blockSource.includes("[")
        ? renderBlock(packages, blocks, blockSource, index, opts)
        : {
            source: blockSource,
            element: toElement(packages, [...definitions, node], index, opts),
          },
    );
  }
  if (closing.length > 0) {
    const end = isStreaming ? (nodes[closing.length]?.start ?? open.length) : open.length;
    blocks.closedSource = source.slice(0, blocks.closedSource.length + end);
    open = open.slice(end);
  }

  if (!isStreaming) blocks.finishedSource = source;

  const elements = blocks.closed.map((block) => block.element);
  if (isStreaming && open.trim() !== "") {
    ({ nodes, definitions } = parseOpen(
      packages,
      blocks.definitions,
      preprocessStreaming(open, true),
    ));
    for (const { node } of nodes) {
      if (node.type === "definition") continue;
      elements.push(toElement(packages, [...definitions, node], elements.length, opts));
    }
  }
  return elements;
}

interface OpenNode {
  node: RootContent;
  start: number;
  source: string;
}

/** Parse the open end with the known definitions in front of it, so its links resolve. */
function parseOpen(
  packages: Packages,
  known: string[],
  open: string,
): { nodes: OpenNode[]; definitions: RootContent[] } {
  const prefix = known.length > 0 ? `${known.join("\n")}\n\n` : "";
  const nodes: OpenNode[] = [];
  const definitions: RootContent[] = [];
  for (const node of parseBody(packages, prefix + open).children) {
    const start = node.position?.start.offset ?? 0;
    if (start < prefix.length) {
      definitions.push(node);
      continue;
    }
    const end = node.position?.end.offset ?? prefix.length + open.length;
    nodes.push({
      node,
      // From the start of the line: the indent of a block is part of it.
      start: open.lastIndexOf("\n", start - prefix.length - 1) + 1,
      source: (prefix + open).slice((prefix + open).lastIndexOf("\n", start - 1) + 1, end),
    });
  }
  return { nodes, definitions };
}

/**
 * How many of the blocks are final. The last one is still open. The one before it is final only
 * when the first line of the last block is complete: until then `***` may turn out to be the
 * start of `***bold***`, which belongs to the paragraph above.
 */
function countClosed(nodes: OpenNode[], open: string): number {
  const last = nodes.at(-1);
  if (!last) return 0;
  const firstLineComplete = open.indexOf("\n", last.start) !== -1;
  return Math.max(0, nodes.length - (firstLineComplete ? 1 : 2));
}

function definitionsIn(node: RootContent, source: string): string[] {
  if (node.type === "definition") return [source.trim()];
  if (!("children" in node)) return [];
  const base = node.position?.start.offset ?? 0;
  const lead = source.length - ((node.position?.end.offset ?? base) - base);
  return (node.children as RootContent[]).flatMap((child) => {
    const start = (child.position?.start.offset ?? base) - base + lead;
    const end = (child.position?.end.offset ?? base) - base + lead;
    return definitionsIn(child, source.slice(start, end));
  });
}

function renderBlock(
  packages: Packages,
  blocks: MarkdownBlocks,
  source: string,
  index: number,
  opts: ParseMarkdownOptions,
): ClosedBlock {
  const { nodes, definitions } = parseOpen(packages, blocks.definitions, source);
  const children = [...definitions, ...nodes.map(({ node }) => node)];
  return { source, element: toElement(packages, children, index, opts) };
}

/**
 * The key is the position, so the block that is being written keeps its place when it closes and
 * a highlighted code block is not mounted again. The line break is what a whole document has
 * between two blocks.
 */
function toElement(
  packages: Packages,
  children: RootContent[],
  index: number,
  opts: ParseMarkdownOptions,
): ReactElement {
  const content = renderTree(packages, { type: "root", children } as MdastRoot, opts);
  return createElement(Fragment, { key: index }, index > 0 ? "\n" : null, content);
}
