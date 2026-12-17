import { ArrowUp, Mic, Paperclip, Send, Square } from "lucide-react";
import { forwardRef, useEffect, useLayoutEffect, useRef } from "react";
import type {
  FormEvent,
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "../../../lib/cn.js";
import type { IconComponent } from "../../../lib/types.js";
import { Button } from "../../primitives/button/index.js";

export type ComposerMode = "chat" | "code" | "infra";

/**
 * How the composer is drawn.
 *
 * - `default`: the two-row card with a divider above the action row.
 * - `compact`: one row that grows with its text up to {@link composerMaxHeight} and then
 *   scrolls, no divider, and a round send button that turns into Stop.
 */
export type ChatComposerVariant = "default" | "compact";

/** Line height of the compact textarea (`leading-6`), in pixels. */
const COMPACT_LINE_PX = 24;

/**
 * The tallest the compact textarea grows before it scrolls: eight lines, or two fifths of the
 * window when that is taller.
 */
export function composerMaxHeight(windowHeight: number): number {
  return Math.max(8 * COMPACT_LINE_PX, Math.round(windowHeight * 0.4));
}

interface ChatComposerProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  mode?: ComposerMode;
  /**
   * Visual variant. Defaults to `"default"`. `"compact"` starts at one row, grows with its text
   * up to {@link composerMaxHeight} and then scrolls, has no divider, and draws a round send
   * button with an arrow that becomes a round Stop while `running`.
   */
  variant?: ChatComposerVariant;
  value: string;
  onValueChange: (next: string) => void;
  onSubmit?: (value: string) => void;
  /**
   * If true, the composer is in "agent running" state — Send becomes a Stop button.
   */
  running?: boolean;
  onStop?: () => void;
  /**
   * Slot above the textarea — used for the folder selector in Infra mode.
   */
  contextSlot?: ReactNode;
  /**
   * Slot above the textarea for attachments / chips.
   */
  attachmentsSlot?: ReactNode;
  /**
   * Slot on the bottom-left of the action row (e.g. custom toggles).
   * Overrides the default attach button entirely when provided.
   */
  leadingActions?: ReactNode;
  /**
   * Slot on the bottom-right (e.g. model selector). Send/stop is appended after this.
   */
  trailingActions?: ReactNode;
  /**
   * Optional attach-file callback. If omitted (and `leadingActions` is also
   * omitted), no attach button is rendered. This avoids fake affordances per
   * Quality Gate §7.
   */
  onAttach?: () => void;
  /**
   * Optional voice-input callback. If omitted, no mic button is rendered.
   * Same rationale as `onAttach`.
   */
  onVoiceInput?: () => void;
  /**
   * Accessible label for the textarea. Falls back to a mode-aware default.
   */
  textareaLabel?: string;
  /**
   * Textarea placeholder. Defaults change by mode.
   */
  placeholder?: string;
  /**
   * Extra textarea props (rows, maxLength…).
   */
  textareaProps?: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">;
  /**
   * Override the submit button's icon. Defaults to a paper-plane (`Send`), or an arrow
   * (`ArrowUp`) in the compact variant.
   * Host apps with their own send affordance (e.g. an arrow) pass it here.
   */
  submitIcon?: IconComponent;
  /**
   * Override the submit button's accessible name. Defaults to "Send message".
   * Host apps with a domain verb (e.g. "Start build session") pass it here.
   */
  submitLabel?: string;
}

const defaultPlaceholder: Record<ComposerMode, string> = {
  chat: "How can I help you today?",
  code: "Type / for commands",
  infra: "Ask about deploys, metrics, env, or rollback…",
};

const defaultTextareaLabel: Record<ComposerMode, string> = {
  chat: "Chat message",
  code: "Code prompt",
  infra: "Infra command",
};

/** Layout effect in the browser; a plain effect on the server, where React 18 warns about the other. */
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Sizes the textarea to its content, capped at {@link composerMaxHeight}, and scrolls past it. */
function fitToContent(box: HTMLTextAreaElement): void {
  const ceiling = composerMaxHeight(window.innerHeight);
  box.style.height = "auto";
  const content = box.scrollHeight;
  box.style.height = `${Math.min(content, ceiling)}px`;
  box.style.overflowY = content > ceiling ? "auto" : "hidden";
}

/**
 * ChatComposer — message input area, shared by Chat / Code / Infra modes.
 *
 * Visual:
 *   - chat / infra → soft card with brand-color ring on focus, generous padding
 *   - code          → compact dense form with mono font, slash prefix hint
 *   - variant="compact" → one growing row, no divider, round send/stop button
 *
 * Stateless: caller controls `value` + handles `onSubmit`. Submit fires on Enter
 * (without Shift). Shift+Enter inserts a newline.
 *
 * Optional affordances (mic, attach) are opt-in via `onVoiceInput` / `onAttach`
 * — Quality Gate §7 forbids rendering fake controls without behavior.
 */
const ChatComposer = forwardRef<HTMLFormElement, ChatComposerProps>(
  (
    {
      className,
      mode = "chat",
      variant = "default",
      value,
      onValueChange,
      onSubmit,
      running = false,
      onStop,
      contextSlot,
      attachmentsSlot,
      leadingActions,
      trailingActions,
      onAttach,
      onVoiceInput,
      textareaLabel,
      placeholder,
      textareaProps,
      submitIcon,
      submitLabel,
      ...props
    },
    ref,
  ) => {
    const isCompact = variant === "compact";
    const SubmitIcon = submitIcon ?? (isCompact ? ArrowUp : Send);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // The compact box follows its text. This is done in script rather than with CSS
    // `field-sizing: content`, which not every browser supports.
    useBrowserLayoutEffect(() => {
      const box = textareaRef.current;
      if (!isCompact || !box) return;
      fitToContent(box);
      const onResize = () => fitToContent(box);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, [isCompact, value]);

    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      if (running) return;
      if (!value.trim()) return;
      onSubmit?.(value);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (running) return;
        if (!value.trim()) return;
        onSubmit?.(value);
      }
    };

    const isCode = mode === "code";

    return (
      <form
        data-slot="chat-composer"
        data-variant={variant}
        ref={ref}
        onSubmit={handleSubmit}
        className={cn(
          isCompact
            ? "rounded-xl border border-border bg-card text-card-foreground transition-colors focus-within:border-foreground/40"
            : [
                "rounded-2xl border border-border bg-card text-card-foreground transition-shadow",
                "focus-within:border-primary/60 focus-within:shadow-glow",
                isCode && "rounded-xl shadow-sm",
              ],
          className,
        )}
        {...props}
      >
        {contextSlot ? (
          <div className="border-border/40 border-b px-3 pt-3">{contextSlot}</div>
        ) : null}

        {attachmentsSlot ? (
          <div className="flex flex-wrap gap-2 px-4 pt-3">{attachmentsSlot}</div>
        ) : null}

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder ?? defaultPlaceholder[mode]}
          aria-label={textareaLabel ?? defaultTextareaLabel[mode]}
          rows={isCode || isCompact ? 1 : 2}
          {...textareaProps}
          className={cn(
            "w-full resize-none bg-transparent",
            "placeholder:text-muted-foreground",
            "focus:outline-none",
            isCompact
              ? "block min-h-6 px-3 pt-2.5 pb-1 text-sm leading-6 [scrollbar-width:thin]"
              : "px-4 py-3",
            isCompact && isCode && "font-mono",
            !isCompact &&
              (isCode ? "font-mono text-code-md" : "min-h-[3.5rem] font-sans text-body-md"),
            textareaProps?.className,
          )}
        />

        <div
          className={cn(
            "flex items-center justify-between gap-2",
            isCompact ? "px-2 pb-2" : "border-border/40 border-t px-3 py-2",
          )}
        >
          <div className="flex items-center gap-1">
            {leadingActions !== undefined ? (
              leadingActions
            ) : onAttach ? (
              <Button
                size="icon"
                variant="ghost"
                type="button"
                onClick={onAttach}
                aria-label="Attach file"
              >
                <Paperclip />
              </Button>
            ) : null}
          </div>
          <div
            className={isCompact ? "flex min-w-0 items-center gap-1.5" : "flex items-center gap-2"}
          >
            {trailingActions}
            {onVoiceInput ? (
              <Button
                size="icon"
                variant="ghost"
                type="button"
                onClick={onVoiceInput}
                aria-label="Voice input"
              >
                <Mic />
              </Button>
            ) : null}
            {running ? (
              <Button
                type="button"
                onClick={onStop}
                size="icon"
                variant={isCompact ? "primary" : "destructive"}
                aria-label="Stop generation"
                {...(isCompact ? { className: "size-8 shrink-0 rounded-full" } : {})}
              >
                <Square
                  {...(isCompact ? { className: "size-3 fill-current", "aria-hidden": true } : {})}
                />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!value.trim()}
                aria-label={submitLabel ?? "Send message"}
                {...(isCompact ? { className: "size-8 shrink-0 rounded-full" } : {})}
              >
                <SubmitIcon {...(isCompact ? { className: "size-4", "aria-hidden": true } : {})} />
              </Button>
            )}
          </div>
        </div>
      </form>
    );
  },
);
ChatComposer.displayName = "ChatComposer";

export { ChatComposer };
