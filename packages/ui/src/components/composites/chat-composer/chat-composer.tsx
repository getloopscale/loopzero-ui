import { ArrowUp, Mic, Paperclip, Square } from "lucide-react";
import type {
  ClipboardEvent,
  DragEvent,
  FormEvent,
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import type { IconComponent } from "../../../lib/types.js";
import { Button } from "../../primitives/button/index.js";

export type ComposerMode = "chat" | "code" | "infra";

/**
 * How tall the composer starts. Both variants look the same and grow with their text up to
 * {@link composerMaxHeight}, then scroll.
 *
 * - `default`: two rows of text.
 * - `compact`: one row.
 */
export type ChatComposerVariant = "default" | "compact";

/** Line height of the textarea (`leading-6`), in pixels. */
const LINE_PX = 24;

/**
 * The tallest the textarea grows before it scrolls: eight lines, or two fifths of the
 * window when that is taller.
 */
export function composerMaxHeight(windowHeight: number): number {
  return Math.max(8 * LINE_PX, Math.round(windowHeight * 0.4));
}

interface ChatComposerProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  mode?: ComposerMode;
  /**
   * How tall the composer starts: two rows with `"default"`, the default, or one with `"compact"`.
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
   * Override the submit button's icon. Defaults to an arrow (`ArrowUp`).
   * Host apps with their own send affordance (e.g. an arrow) pass it here.
   */
  submitIcon?: IconComponent;
  /**
   * Override the submit button's accessible name. Defaults to "Send message".
   * Host apps with a domain verb (e.g. "Start build session") pass it here.
   */
  submitLabel?: string;
  /** Turns the text field and the built-in buttons off. */
  disabled?: boolean;
  /**
   * Why the last message was not sent. Shown under the text and read out. Keep `value` as it was,
   * so the person can try again.
   */
  error?: ReactNode;
  /**
   * Receives files pasted into the text or dropped on the composer. Show them in
   * `attachmentsSlot`. Without it the composer takes text only.
   */
  onFiles?: (files: File[]) => void;
}

const defaultPlaceholder = {
  chat: "chatComposer.chatPlaceholder",
  code: "chatComposer.codePlaceholder",
  infra: "chatComposer.infraPlaceholder",
} as const satisfies Record<ComposerMode, MessageKey>;

const defaultTextareaLabel = {
  chat: "chatComposer.chatLabel",
  code: "chatComposer.codeLabel",
  infra: "chatComposer.infraLabel",
} as const satisfies Record<ComposerMode, MessageKey>;

/** Icon buttons of the action row. */
const QUIET_ACTION = "size-7 rounded-md text-muted-foreground hover:text-foreground";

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
 * Visual: one bordered box with the text above and a row of quiet actions below, ending in a round
 * send button that turns into Stop. `mode="code"` sets the text in mono.
 *
 * Stateless: caller controls `value` + handles `onSubmit`. Submit fires on Enter
 * (without Shift). Shift+Enter inserts a newline. `textareaProps.onKeyDown` runs first, and can
 * take a key for itself with `preventDefault()`.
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
      disabled = false,
      error,
      onFiles,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const errorId = useId();
    const [dropping, setDropping] = useState(false);
    const isCompact = variant === "compact";
    const SubmitIcon = submitIcon ?? ArrowUp;
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // The box follows its text. This is done in script rather than with CSS
    // `field-sizing: content`, which not every browser supports.
    useBrowserLayoutEffect(() => {
      const box = textareaRef.current;
      if (!box) return;
      fitToContent(box);
      const onResize = () => fitToContent(box);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, [value]);

    // A composer inside `display: none` has no height to measure, and a narrower one wraps its text
    // into more lines. Only the width is followed, because the fit itself changes the height.
    useEffect(() => {
      const box = textareaRef.current;
      if (!box || typeof ResizeObserver === "undefined") return;
      let lastWidth = box.clientWidth;
      const observer = new ResizeObserver(([entry]) => {
        const width = entry?.contentRect.width ?? 0;
        if (width === lastWidth) return;
        lastWidth = width;
        fitToContent(box);
      });
      observer.observe(box);
      return () => observer.disconnect();
    }, []);

    const submit = () => {
      if (running || disabled || !value.trim()) return;
      onSubmit?.(value);
    };

    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      submit();
    };

    const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
      textareaProps?.onKeyDown?.(e);
      if (e.defaultPrevented) return;
      // Enter that ends a word in an input method (Japanese, Chinese, Korean) is not a send.
      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
        e.preventDefault();
        submit();
      }
    };

    const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
      textareaProps?.onPaste?.(e);
      const files = [...(e.clipboardData?.files ?? [])];
      if (!onFiles || e.defaultPrevented || files.length === 0) return;
      e.preventDefault();
      onFiles(files);
    };

    const takesDrop = (e: DragEvent) =>
      onFiles !== undefined && !disabled && [...e.dataTransfer.types].includes("Files");
    const dropProps = onFiles
      ? {
          onDragOver: (e: DragEvent<HTMLFormElement>) => {
            props.onDragOver?.(e);
            if (!takesDrop(e)) return;
            e.preventDefault();
            setDropping(true);
          },
          onDragLeave: (e: DragEvent<HTMLFormElement>) => {
            props.onDragLeave?.(e);
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropping(false);
          },
          onDrop: (e: DragEvent<HTMLFormElement>) => {
            props.onDrop?.(e);
            setDropping(false);
            if (!takesDrop(e)) return;
            e.preventDefault();
            onFiles([...e.dataTransfer.files]);
          },
        }
      : undefined;

    const isCode = mode === "code";

    return (
      <form
        data-slot="chat-composer"
        data-variant={variant}
        ref={ref}
        onSubmit={handleSubmit}
        className={cn(
          "border-border bg-card text-card-foreground focus-within:border-foreground/40 rounded-xl border [overflow-wrap:anywhere] transition-colors",
          dropping && "border-primary bg-muted",
          className,
        )}
        {...props}
        {...dropProps}
      >
        {contextSlot ? <div className="px-2 pt-2">{contextSlot}</div> : null}

        {attachmentsSlot ? (
          <div className="flex flex-wrap gap-2 px-3 pt-3">{attachmentsSlot}</div>
        ) : null}

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={placeholder ?? t(defaultPlaceholder[mode])}
          aria-label={textareaLabel ?? t(defaultTextareaLabel[mode])}
          aria-describedby={error ? errorId : undefined}
          rows={isCompact ? 1 : 2}
          disabled={disabled}
          {...textareaProps}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className={cn(
            "block min-h-6 w-full resize-none bg-transparent px-3 pt-2.5 pb-1 text-sm leading-6",
            "placeholder:text-muted-foreground [scrollbar-width:thin] focus:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-60",
            isCode && "font-mono",
            textareaProps?.className,
          )}
        />

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-destructive text-label px-3 py-1 [overflow-wrap:anywhere]"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            {leadingActions !== undefined ? (
              leadingActions
            ) : onAttach ? (
              <Button
                size="icon"
                variant="ghost"
                type="button"
                onClick={onAttach}
                disabled={disabled}
                aria-label={t("chatComposer.attach")}
                className={QUIET_ACTION}
              >
                <Paperclip />
              </Button>
            ) : null}
          </div>
          <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1.5">
            {trailingActions}
            {onVoiceInput ? (
              <Button
                size="icon"
                variant="ghost"
                type="button"
                onClick={onVoiceInput}
                disabled={disabled}
                aria-label={t("chatComposer.voice")}
                className={QUIET_ACTION}
              >
                <Mic />
              </Button>
            ) : null}
            {running ? (
              <Button
                type="button"
                onClick={onStop}
                size="icon"
                variant="primary"
                aria-label={t("chatComposer.stop")}
                className="size-8 shrink-0 rounded-full"
              >
                <Square className="!size-3.5 fill-current" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={disabled || !value.trim()}
                aria-label={submitLabel ?? t("chatComposer.send")}
                className="size-8 shrink-0 rounded-full"
              >
                <SubmitIcon className="size-4" aria-hidden={true} />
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
