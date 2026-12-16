import { act, cleanup } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { builtinThemes } from "./index.js";
import { ThemeProvider } from "./theme-provider.js";

afterEach(cleanup);

function app() {
  return (
    <ThemeProvider themes={builtinThemes} defaultTheme="loopscale" defaultMode="dark">
      <main>Hello</main>
    </ThemeProvider>
  );
}

describe("theme CSS in the server HTML", () => {
  it("the server HTML carries the CSS variables of every theme, a saved one included", () => {
    const html = renderToString(app());
    const style = html.match(/<style id="loopzero-ui-theme-vars"[^>]*>([\s\S]*?)<\/style>/);
    expect(style?.[1]).toContain('[data-theme="dracula"]');
    expect(style?.[1]).toContain('[data-theme="loopscale"]');
  });

  it("hydrates that HTML without a mismatch", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(app());
    const recoverable: unknown[] = [];
    const root = await act(async () =>
      hydrateRoot(container, app(), { onRecoverableError: (error) => recoverable.push(error) }),
    );
    expect(recoverable).toEqual([]);
    act(() => root.unmount());
    container.remove();
  });
});
