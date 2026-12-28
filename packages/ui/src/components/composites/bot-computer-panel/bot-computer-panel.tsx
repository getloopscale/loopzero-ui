import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { BotComputerPanelView } from "./bot-computer-panel-view.client.js";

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

export interface BotComputerPanelProps extends HTMLAttributes<HTMLElement> {
  botName: string;
  state: BotComputerState;
  /** Name of the bot that holds the computer while it is `busy`. */
  holder?: string;
  /** The live screen, such as an `iframe`. Shown while `watching` and `person`. */
  children?: ReactNode;
  /**
   * `thumbnail` shows the screen small and out of reach of the mouse and the keyboard, with one
   * button over it that calls `onOpen`. `fill` gives the screen the height its parent has left, and
   * `full` keeps it at 16:9. Default `full`.
   */
  size?: "full" | "fill" | "thumbnail";
  onOpen?: () => void | Promise<void>;
  /**
   * Each action shows its button in the states it applies to, when it is given. The buttons wait for
   * a promise, and a rejection shows its message.
   */
  onWatch?: () => void | Promise<void>;
  onTakeOver?: () => void | Promise<void>;
  onGiveBack?: () => void | Promise<void>;
  onStop?: () => void | Promise<void>;
  /** More buttons of the product, after the ones of the panel. The thumbnail has no room for them. */
  actions?: ReactNode;
  /** An action is on its way, for an app that keeps track itself. The buttons wait. */
  pending?: boolean;
  /** Why the last action failed. Shown in place of a rejection. */
  error?: string;
  labels?: Partial<BotComputerPanelLabels>;
}

/**
 * BotComputerPanel: the frame around a bot's live screen. It says who is in control and passes the
 * control between the bot and the person. The app brings the screen itself.
 */
const BotComputerPanel = forwardRef<HTMLElement, BotComputerPanelProps>(
  ({ labels: { states, open, ...labels } = {}, ...props }, ref) => (
    <BotComputerPanelView
      ref={ref}
      labels={labels}
      statusLabel={states?.[props.state](props.botName, props.holder)}
      openLabel={open?.(props.botName)}
      {...props}
    />
  ),
);
BotComputerPanel.displayName = "BotComputerPanel";

export { BotComputerPanel };
