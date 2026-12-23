import { act, render, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Markdown, preloadMarkdown } from "./index.js";

describe("<Markdown>", () => {
  it("drops javascript: links", async () => {
    const { container } = render(<Markdown source="[x](javascript:alert(1))" />);
    await waitFor(() => expect(container.textContent).toContain("x"));
    for (const el of container.querySelectorAll("[href]")) {
      expect(el.getAttribute("href")?.toLowerCase().startsWith("javascript:")).toBe(false);
    }
  });

  it("applies allowedProtocols to href", async () => {
    const { container } = render(
      <Markdown
        source="[a](http://e.com) [b](https://e.com) [c](/docs)"
        allowedProtocols={["https"]}
      />,
    );
    await waitFor(() => expect(container.querySelector('a[href="https://e.com"]')).not.toBeNull());
    expect(container.querySelector('a[href="http://e.com"]')).toBeNull();
    expect(container.querySelector('a[href="/docs"]')).not.toBeNull();
  });

  it("applies allowedProtocols to src", async () => {
    const { container } = render(
      <Markdown
        source="![i](http://e.com/a.png) ![j](https://e.com/b.png)"
        allowedProtocols={["https"]}
      />,
    );
    await waitFor(() =>
      expect(container.querySelector('img[src="https://e.com/b.png"]')).not.toBeNull(),
    );
    expect(container.querySelector('img[src="http://e.com/a.png"]')).toBeNull();
  });

  it("never renders raw HTML", async () => {
    const { container } = render(<Markdown source="<img src=x onerror=alert(1)>" />);
    await new Promise((r) => setTimeout(r, 50));
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[onerror]")).toBeNull();
  });

  it("re-parses when allowedProtocols changes", async () => {
    const src = "[a](http://e.com)";
    const { container, rerender } = render(<Markdown source={src} allowedProtocols={["https"]} />);
    await waitFor(() => expect(container.textContent).toContain("a"));
    expect(container.querySelector('a[href="http://e.com"]')).toBeNull();
    rerender(<Markdown source={src} allowedProtocols={["http", "https"]} />);
    await waitFor(() => expect(container.querySelector('a[href="http://e.com"]')).not.toBeNull());
  });

  it("shows the whole document in the first render once the parser has loaded", async () => {
    await preloadMarkdown();
    const { container } = render(<Markdown source={"# Title\n\nBody **bold**."} />);
    expect(container.querySelector("h1")).toHaveTextContent("Title");
    expect(container.querySelector("strong")).toHaveTextContent("bold");
  });

  it("renders the document on the server, and hydrates without a mismatch", async () => {
    await preloadMarkdown();
    const app = <Markdown source={"# Title\n\n- one\n- two"} />;
    const host = document.createElement("div");
    host.innerHTML = renderToString(app);
    expect(host.querySelector("h1")).toHaveTextContent("Title");
    expect(host.querySelectorAll("li")).toHaveLength(2);
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, app, { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

  it("shows a fence without a language as a code block with its lines", async () => {
    await preloadMarkdown();
    const { container } = render(<Markdown source={"```\nfirst\nsecond\n```"} />);
    expect(container.querySelector("pre")?.textContent).toContain("first\nsecond");
  });

  it("keeps a finished code block mounted while the text after it grows", async () => {
    await preloadMarkdown();
    const code = "```ts\nconst a = 1;\n```\n\n";
    const { container, rerender } = render(<Markdown isStreaming source={code} />);
    const block = container.querySelector("pre");
    rerender(<Markdown isStreaming source={`${code}And then\n\nmore`} />);
    rerender(<Markdown source={`${code}And then\n\nmore text.`} />);
    expect(block).not.toBeNull();
    expect(container.querySelector("pre")).toBe(block);
  });
});
