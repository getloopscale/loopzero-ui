/**
 * Structural mirror of the `@getloopscale/loopzero-sdk` `SDKMessage` stream surface — the
 * fields `useAgentStream` reads. Declared locally so loopzero-ui keeps ZERO runtime
 * coupling to `@getloopscale/loopzero-sdk` (M5 ADR-1): the SDK's real `Run.stream()` /
 * `subscribe()` output is structurally assignable to this permissive shape, and
 * so is a plain mock or any non-SDK source. `@getloopscale/loopzero-sdk` is a devDep (types +
 * the real-LLM test) only — never a runtime import.
 *
 * Covers both granularities the Harness emits:
 * - coarse `assistant` turns from `Run.stream()` (complete `content`),
 * - fine `text_delta` frames from `onDelta` / a `subscribe()` handler.
 */
export interface SdkStreamMessage {
  /** Discriminator: "text_delta" | "assistant" | "tool_call" | "thinking" | "error" | "done" | … (others ignored). */
  readonly type: string;
  /** Fine-grained token text (`text_delta`) or reasoning text (`thinking`). */
  readonly text?: string;
  /** Complete assistant turn (`assistant`): the model's content blocks. */
  readonly message?: {
    readonly content?: ReadonlyArray<{ readonly type?: string; readonly text?: string }>;
  };
  /** Tool lifecycle (`tool_call`). */
  readonly call_id?: string;
  readonly name?: string;
  /** Tool status as emitted by the SDK: "running" | "completed" | "error". */
  readonly status?: string;
  readonly result?: unknown;
  /** Error surface (`error`). */
  readonly error?: string | { readonly message?: string };
}

/** Live consumption status of an agent stream. */
export type AgentStreamStatus = "idle" | "streaming" | "done" | "error";
