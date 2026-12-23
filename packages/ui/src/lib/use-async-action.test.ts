import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsyncAction } from "./use-async-action.js";

describe("useAsyncAction", () => {
  it("is pending until the action settles and reports success", async () => {
    const { result } = renderHook(() => useAsyncAction());
    let finish = () => {};
    let outcome: Promise<boolean> | undefined;
    act(() => {
      outcome = result.current.run(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      );
    });
    expect(result.current.pending).toBe(true);
    await act(async () => {
      finish();
      await outcome;
    });
    expect(await outcome).toBe(true);
    expect(result.current.pending).toBe(false);
  });

  it("keeps the message of a failure until it is cleared", async () => {
    const { result } = renderHook(() => useAsyncAction());
    await act(async () => {
      const succeeded = await result.current.run(() => Promise.reject(new Error("No credit left")));
      expect(succeeded).toBe(false);
    });
    expect(result.current).toMatchObject({ pending: false, error: "No credit left" });
    act(() => result.current.clear());
    expect(result.current.error).toBeUndefined();
  });

  it("drops a second run while the first is pending", async () => {
    const { result } = renderHook(() => useAsyncAction());
    const second = vi.fn();
    let finish = () => {};
    await act(async () => {
      const first = result.current.run(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      );
      expect(await result.current.run(second)).toBe(false);
      finish();
      await first;
    });
    expect(second).not.toHaveBeenCalled();
  });
});
