import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useLoopZeroUIVite from "./vite-plugin.js";

describe("useLoopZeroUIVite — factory shape (LoopZero contract)", () => {
  it("is a callable default export", () => {
    expect(typeof useLoopZeroUIVite).toBe("function");
  });

  it("returns exactly ONE Vite Plugin object (not array, not null)", () => {
    const plugin = useLoopZeroUIVite();
    expect(plugin).toBeTypeOf("object");
    expect(plugin).not.toBeNull();
    expect(Array.isArray(plugin)).toBe(false);
  });

  it("returned plugin has `name` of type string", () => {
    const plugin = useLoopZeroUIVite();
    expect(typeof plugin.name).toBe("string");
    expect(plugin.name.length).toBeGreaterThan(0);
  });

  it("uses the documented name slug", () => {
    const plugin = useLoopZeroUIVite();
    expect(plugin.name).toBe("@getloopscale/loopzero-ui/vite-plugin");
  });

  it("exposes a config() hook", () => {
    const plugin = useLoopZeroUIVite();
    expect(typeof plugin.config).toBe("function");
  });
});

describe("useLoopZeroUIVite — graceful peer-dep handling", () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it("does NOT throw when @tailwindcss/vite is unresolvable", async () => {
    // Mock the dynamic import to simulate a consumer environment where the
    // optional peer-dep `@tailwindcss/vite` is not installed. The config()
    // hook must degrade gracefully via console.warn instead of throwing —
    // LoopZero's integrateUseLoopZeroUI() expects this contract.
    vi.doMock("@tailwindcss/vite", () => {
      throw new Error("Cannot find module '@tailwindcss/vite'");
    });
    const plugin = useLoopZeroUIVite();
    const config = plugin.config as (
      // biome-ignore lint/suspicious/noExplicitAny: vite Plugin config hook
      arg?: any,
      // biome-ignore lint/suspicious/noExplicitAny: vite env arg
      env?: any,
    ) => Promise<unknown> | unknown;
    await expect(
      Promise.resolve(config({}, { command: "serve", mode: "development" })),
    ).resolves.not.toThrow();
    vi.doUnmock("@tailwindcss/vite");
  });

  it("warns the consumer when @tailwindcss/vite is missing", async () => {
    // Force the dynamic import to fail so we exercise the graceful-degrade
    // code path regardless of whether the peer-dep is installed locally.
    vi.doMock("@tailwindcss/vite", () => {
      throw new Error("Cannot find module '@tailwindcss/vite'");
    });
    const plugin = useLoopZeroUIVite();
    // biome-ignore lint/suspicious/noExplicitAny: vite Plugin config hook
    const config = plugin.config as (arg?: any, env?: any) => Promise<unknown>;
    await config({}, { command: "serve", mode: "development" });
    expect(warnSpy).toHaveBeenCalled();
    const message = warnSpy.mock.calls.map((c: unknown[]) => c.join(" ")).join("\n");
    expect(message).toMatch(/@tailwindcss\/vite/);
    vi.doUnmock("@tailwindcss/vite");
  });

  it("when opts.tailwind === false, does NOT warn and does NOT attempt resolution", async () => {
    const plugin = useLoopZeroUIVite({ tailwind: false });
    // biome-ignore lint/suspicious/noExplicitAny: vite Plugin config hook
    const config = plugin.config as (arg?: any, env?: any) => Promise<unknown>;
    await config({}, { command: "serve", mode: "development" });
    expect(warnSpy).not.toHaveBeenCalled();
  });
});

describe("useLoopZeroUIVite — virtual library-sources module", () => {
  it("resolves `virtual:@getloopscale/loopzero-ui/library-sources.css` via resolveId", () => {
    const plugin = useLoopZeroUIVite();
    const resolveId = plugin.resolveId as (id: string) => string | undefined;
    expect(typeof resolveId).toBe("function");
    const resolved = resolveId("virtual:@getloopscale/loopzero-ui/library-sources.css");
    expect(resolved).toBeTruthy();
  });

  it("load() returns CSS for the virtual module (RFC 0008 follow-up #2: emits only consumer extra globs; default @source is gone — pre-compiled into dist/components.css)", () => {
    const plugin = useLoopZeroUIVite();
    const resolveId = plugin.resolveId as (id: string) => string | undefined;
    const load = plugin.load as (id: string) => string | undefined;
    const id = resolveId("virtual:@getloopscale/loopzero-ui/library-sources.css") as string;
    const css = load(id);
    expect(css).toBeTruthy();
    // Default (no contentExtra) emits an explanatory comment block, NOT
    // the broken `@source "node_modules/@getloopscale/loopzero-ui/..."` glob.
    expect(css).toMatch(/pre-compiled utility CSS/);
    expect(css).toContain("dist/components.css");
  });

  it("load() emits @source for consumer-supplied contentExtra globs only", () => {
    const plugin = useLoopZeroUIVite({ contentExtra: ["./my-app/**/*.tsx"] });
    const resolveId = plugin.resolveId as (id: string) => string | undefined;
    const load = plugin.load as (id: string) => string | undefined;
    const id = resolveId("virtual:@getloopscale/loopzero-ui/library-sources.css") as string;
    const css = load(id);
    expect(css).toMatch(/@source "\.\/my-app\/\*\*\/\*\.tsx";/);
  });

  it("returns undefined for unrelated ids (no global side effects)", () => {
    const plugin = useLoopZeroUIVite();
    const resolveId = plugin.resolveId as (id: string) => string | undefined;
    expect(resolveId("/some/other/file.css")).toBeUndefined();
    expect(resolveId("react")).toBeUndefined();
  });
});
