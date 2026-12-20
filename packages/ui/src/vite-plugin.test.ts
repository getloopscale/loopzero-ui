import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useLoopZeroUIVite from "./vite-plugin.js";

describe("useLoopZeroUIVite — graceful peer-dep handling", () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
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
  it("load() returns CSS for the virtual module (RFC 0008 follow-up #2: emits only consumer extra globs; default @source is gone — pre-compiled into dist/components.css)", () => {
    const plugin = useLoopZeroUIVite();
    const resolveId = plugin.resolveId as (id: string) => string | undefined;
    const load = plugin.load as (id: string) => string | undefined;
    const id = resolveId("virtual:loopzero-ui/library-sources.css") as string;
    const css = load(id);
    expect(css).toBeTruthy();
    // Default (no contentExtra) emits an explanatory comment block, NOT
    // the broken `@source "node_modules/loopzero-ui/..."` glob.
    expect(css).toMatch(/pre-compiled utility CSS/);
    expect(css).toContain("dist/components.css");
  });

  it("load() emits @source for consumer-supplied contentExtra globs only", () => {
    const plugin = useLoopZeroUIVite({ contentExtra: ["./my-app/**/*.tsx"] });
    const resolveId = plugin.resolveId as (id: string) => string | undefined;
    const load = plugin.load as (id: string) => string | undefined;
    const id = resolveId("virtual:loopzero-ui/library-sources.css") as string;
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
