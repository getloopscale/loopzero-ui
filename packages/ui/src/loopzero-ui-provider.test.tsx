import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { builtinThemes } from "./themes/index.js";
import { LoopZeroUIProvider } from "./loopzero-ui-provider.js";

/**
 * Tests for `<LoopZeroUIProvider>` — the primary entry point that composes
 * `<ThemeProvider>` + `<Toaster>`. Covers:
 *   1. Children render through the provider stack.
 *   2. `<ThemeProvider>` applies `data-theme` + `data-mode` to <html>.
 *   3. `<Toaster>` viewport is mounted in the DOM (toast functionality).
 *   4. `theme` prop pass-through reaches `<ThemeProvider>`.
 *   5. `toaster` prop pass-through reaches `<Toaster>`.
 */
describe("LoopZeroUIProvider", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-mode");
    document.documentElement.classList.remove("dark");
    // T5.1/D6: localStorage state leak across tests can promote a stored
    // mode that disagrees with the per-test defaultMode assertion.
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
  });

  afterEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-mode");
    document.documentElement.classList.remove("dark");
  });

  it("renders children", () => {
    render(
      <LoopZeroUIProvider>
        <span data-testid="child">hello</span>
      </LoopZeroUIProvider>,
    );
    expect(screen.getByTestId("child")).toHaveTextContent("hello");
  });

  it("applies default theme (violet-forge) to <html>", () => {
    render(
      <LoopZeroUIProvider>
        <div>content</div>
      </LoopZeroUIProvider>,
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("violet-forge");
  });

  it("applies default mode (dark) to <html>", () => {
    // Post-T5.1 (ADR-0009): respect-system-mode default = true; jsdom's
    // matchMedia returns matches=false → mode resolves to "light" unless
    // explicitly disabled. Pass theme.respectSystemMode={false} to assert
    // the legacy dark-first default behavior in isolation.
    render(
      <LoopZeroUIProvider theme={{ respectSystemMode: false }}>
        <div>content</div>
      </LoopZeroUIProvider>,
    );
    expect(document.documentElement.getAttribute("data-mode")).toBe("dark");
  });

  it("mounts the Toaster viewport in the DOM", () => {
    render(
      <LoopZeroUIProvider>
        <div>content</div>
      </LoopZeroUIProvider>,
    );
    // Radix Toast.Viewport renders <div role="region" aria-label="Notifications (F8)">
    // wrapping the <ol> that carries our position classes.
    const region = document.querySelector('[role="region"][aria-label^="Notifications"]');
    expect(region).not.toBeNull();
    expect(region?.querySelector("ol")).not.toBeNull();
  });

  it("passes theme prop through to <ThemeProvider> (defaultMode override)", () => {
    render(
      <LoopZeroUIProvider theme={{ defaultMode: "light", storageKey: null }}>
        <div>content</div>
      </LoopZeroUIProvider>,
    );
    expect(document.documentElement.getAttribute("data-mode")).toBe("light");
  });

  it("passes theme prop through to <ThemeProvider> (defaultTheme override)", () => {
    render(
      <LoopZeroUIProvider
        theme={{
          defaultTheme: "classic-paper",
          themes: builtinThemes,
          storageKey: null,
        }}
      >
        <div>content</div>
      </LoopZeroUIProvider>,
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("classic-paper");
  });

  it("passes toaster prop through to <Toaster> (position override)", () => {
    render(
      <LoopZeroUIProvider toaster={{ position: "top-left" }}>
        <div>content</div>
      </LoopZeroUIProvider>,
    );
    const ol = document.querySelector(
      '[role="region"][aria-label^="Notifications"] ol',
    ) as HTMLOListElement | null;
    expect(ol).not.toBeNull();
    expect(ol?.className).toContain("top-4");
    expect(ol?.className).toContain("left-4");
  });

  it("exposes a stable displayName", () => {
    expect(LoopZeroUIProvider.displayName).toBe("LoopZeroUIProvider");
  });
});
