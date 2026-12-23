import { MonitorOff } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../../lib/cn.js";
import { Button } from "../../primitives/button/index.js";

/**
 * Who has the bot's computer. `off` is not shown to anyone, `watching` shows the bot at work,
 * `person` gives the person its keyboard and mouse, and `busy` is held by another bot.
 */
export type BotComputerState = "off" | "starting" | "watching" | "person" | "busy" | "unavailable";

export interface BotComputerPanelLabels {
  states: Record<BotComputerState, (botName: string, holder?: string) => string>;
  watch: string;
  takeOver: string;
  giveBack: string;
  stop: string;
  open: (botName: string) => string;
}

const DEFAULT_LABELS: BotComputerPanelLabels = {
  states: {
    off: (bot) => `${bot}'s screen is off`,
    starting: (bot) => `Opening ${bot}'s screen`,
    watching: (bot) => `You are watching ${bot} work`,
    person: (bot) => `You have control. ${bot} waits until you give it back`,
    busy: (_bot, holder) => `${holder ?? "Another bot"} is using the computer`,
    unavailable: () => "The computer is not available",
  },
  watch: "Watch",
  takeOver: "Take control",
  giveBack: "Give it back",
  stop: "Stop watching",
  open: (bot) => `Open ${bot}'s screen`,
};

export interface BotComputerPanelProps extends HTMLAttributes<HTMLElement> {
  botName: string;
  state: BotComputerState;
  /** Name of the bot that holds the computer while it is `busy`. */
  holder?: string;
  /** The live screen, such as an `iframe`. Shown while `watching` and `person`. */
  children?: ReactNode;
  /**
   * `thumbnail` shows the screen small and out of reach of the mouse and the keyboard, with one
   * button over it that calls `onOpen`. Default `full`.
   */
  size?: "full" | "thumbnail";
  onOpen?: () => void;
  /** Each action shows its button in the states it applies to, when it is given. */
  onWatch?: () => void;
  onTakeOver?: () => void;
  onGiveBack?: () => void;
  onStop?: () => void;
  /** An action is on its way. The buttons wait. */
  pending?: boolean;
  /** Why the last action failed. */
  error?: string;
  labels?: Partial<BotComputerPanelLabels>;
}

/**
 * BotComputerPanel: the frame around a bot's live screen. It says who is in control and passes the
 * control between the bot and the person. The app brings the screen itself.
 */
const BotComputerPanel = forwardRef<HTMLElement, BotComputerPanelProps>(
  (
    {
      className,
      botName,
      state,
      holder,
      children,
      size = "full",
      onOpen,
      onWatch,
      onTakeOver,
      onGiveBack,
      onStop,
      pending = false,
      error,
      labels,
      ...props
    },
    ref,
  ) => {
    const text = { ...DEFAULT_LABELS, ...labels };
    const live = state === "watching" || state === "person";
    const status = text.states[state](botName, holder);
    if (size === "thumbnail") {
      return (
        <section
          data-slot="bot-computer-panel"
          data-state={state}
          data-size={size}
          ref={ref}
          aria-label={`${botName}: ${status}`}
          className={cn("flex w-56 max-w-full min-w-0 flex-col gap-2", className)}
          {...props}
        >
          <div
            className={cn(
              "bg-muted relative aspect-video w-full overflow-hidden rounded-lg border",
              state === "person" ? "border-primary" : "border-border",
            )}
          >
            <div
              className="pointer-events-none grid size-full"
              aria-hidden="true"
              ref={(node) => {
                // React 18 and 19 disagree on the `inert` attribute; the property works in both.
                if (node) node.inert = true;
              }}
            >
              {live ? (
                children
              ) : (
                <MonitorOff className="text-muted-foreground size-5 place-self-center" />
              )}
            </div>
            {onOpen ? (
              <button
                type="button"
                aria-label={text.open(botName)}
                disabled={pending}
                onClick={onOpen}
                className="hover:bg-foreground/5 focus-visible:ring-ring absolute inset-0 rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
              />
            ) : null}
          </div>
          <p role="status" className="text-muted-foreground text-xs break-words">
            {status}
          </p>
          {error ? (
            <p role="alert" className="text-destructive text-xs break-words">
              {error}
            </p>
          ) : null}
        </section>
      );
    }
    return (
      <section
        data-slot="bot-computer-panel"
        data-state={state}
        ref={ref}
        aria-label={`${botName}: ${status}`}
        className={cn("flex min-w-0 flex-col gap-3", className)}
        {...props}
      >
        <div className="flex min-h-9 flex-wrap items-center gap-2">
          <p role="status" className="text-body-sm min-w-0 flex-1 basis-48 font-medium break-words">
            {status}
          </p>
          {state === "off" && onWatch ? (
            <Button size="sm" disabled={pending} onClick={onWatch}>
              {text.watch}
            </Button>
          ) : null}
          {state === "watching" && onTakeOver ? (
            <Button size="sm" disabled={pending} onClick={onTakeOver}>
              {text.takeOver}
            </Button>
          ) : null}
          {state === "person" && onGiveBack ? (
            <Button size="sm" disabled={pending} onClick={onGiveBack}>
              {text.giveBack}
            </Button>
          ) : null}
          {live && onStop ? (
            <Button size="sm" variant="secondary" disabled={pending} onClick={onStop}>
              {text.stop}
            </Button>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-body-sm text-destructive break-words">
            {error}
          </p>
        ) : null}
        <div
          className={cn(
            "bg-muted grid aspect-video w-full overflow-hidden rounded-lg border",
            state === "person" ? "border-primary ring-primary ring-2" : "border-border",
          )}
        >
          {live ? (
            children
          ) : (
            <MonitorOff
              className="text-muted-foreground size-6 place-self-center"
              aria-hidden="true"
            />
          )}
        </div>
      </section>
    );
  },
);
BotComputerPanel.displayName = "BotComputerPanel";

export { BotComputerPanel };
