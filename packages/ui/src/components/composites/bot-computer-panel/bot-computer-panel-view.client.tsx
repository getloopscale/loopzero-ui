"use client";

import { Loader2, MonitorOff } from "lucide-react";
import { forwardRef } from "react";
import { ActionError } from "../../../lib/bot-face/action-error.js";
import { useBotAction } from "../../../lib/bot-face/use-bot-action.js";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Button } from "../../primitives/button/index.js";

import type { BotComputerPanelLabels, BotComputerPanelProps } from "./bot-computer-panel.js";

const defaultLabels = (t: ReturnType<typeof useLabels>): BotComputerPanelLabels => ({
  states: {
    off: (name) => t("botComputerPanel.off", { name }),
    starting: (name) => t("botComputerPanel.starting", { name }),
    watching: (name) => t("botComputerPanel.watching", { name }),
    person: (name) => t("botComputerPanel.person", { name }),
    busy: (_name, holder) =>
      holder ? t("botComputerPanel.busy", { holder }) : t("botComputerPanel.busyByAnother"),
    unavailable: () => t("botComputerPanel.unavailable"),
  },
  watch: t("botComputerPanel.watch"),
  takeOver: t("botComputerPanel.takeOver"),
  giveBack: t("botComputerPanel.giveBack"),
  stop: t("botComputerPanel.stop"),
  open: (name) => t("botComputerPanel.open", { name }),
});

export interface BotComputerPanelViewProps extends Omit<BotComputerPanelProps, "labels"> {
  /** The words of the app, already written for this bot: a function does not cross from a server. */
  labels?: Partial<Omit<BotComputerPanelLabels, "states" | "open">>;
  statusLabel?: string;
  openLabel?: string;
}

export const BotComputerPanelView = forwardRef<HTMLElement, BotComputerPanelViewProps>(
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
      actions,
      pending = false,
      error,
      labels,
      statusLabel,
      openLabel,
      ...props
    },
    ref,
  ) => {
    const t = useLabels();
    const text = { ...defaultLabels(t), ...labels };
    const action = useBotAction();
    const waiting = pending || action.pending;
    const live = state === "watching" || state === "person";
    const status = statusLabel ?? text.states[state](botName, holder);
    const primary = {
      off: { label: text.watch, onPress: onWatch },
      watching: { label: text.takeOver, onPress: onTakeOver },
      person: { label: text.giveBack, onPress: onGiveBack },
      starting: undefined,
      busy: undefined,
      unavailable: undefined,
    }[state];
    const Off = state === "starting" ? Loader2 : MonitorOff;
    const off = (
      <Off
        className={cn(
          "text-muted-foreground place-self-center",
          size === "thumbnail" ? "size-5" : "size-6",
          state === "starting" && "animate-spin",
        )}
        aria-hidden="true"
      />
    );
    const failure = error ? (
      <p role="alert" className="text-body-sm text-destructive">
        {error}
      </p>
    ) : (
      <ActionError what={t("botComputerPanel.error")} reason={action.error} />
    );
    if (size === "thumbnail") {
      return (
        <section
          data-slot="bot-computer-panel"
          data-state={state}
          data-size={size}
          ref={ref}
          aria-label={`${botName}: ${status}`}
          className={cn(
            "flex w-56 max-w-full min-w-0 flex-col gap-2 [overflow-wrap:anywhere]",
            className,
          )}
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
              {live ? children : off}
            </div>
            {onOpen ? (
              <button
                type="button"
                aria-label={openLabel ?? text.open(botName)}
                disabled={waiting}
                onClick={() => action.run(onOpen)}
                className="hover:bg-foreground/5 focus-visible:ring-ring absolute inset-0 rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
              />
            ) : null}
          </div>
          <p role="status" className="text-muted-foreground text-xs">
            {status}
          </p>
          {failure}
        </section>
      );
    }
    return (
      <section
        data-slot="bot-computer-panel"
        data-state={state}
        data-size={size}
        ref={ref}
        aria-label={`${botName}: ${status}`}
        className={cn(
          "flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]",
          size === "fill" && "h-full min-h-0",
          className,
        )}
        {...props}
      >
        <div className="flex min-h-9 flex-wrap items-center gap-2">
          <p role="status" className="text-body-sm min-w-0 flex-1 basis-48 font-medium">
            {status}
          </p>
          {/* One button for the three, so it keeps the focus when the control changes hands. */}
          {primary?.onPress ? (
            <Button
              size="sm"
              disabled={waiting}
              onClick={() => primary.onPress && action.run(primary.onPress)}
            >
              {primary.label}
            </Button>
          ) : null}
          {live && onStop ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={waiting}
              onClick={() => action.run(onStop)}
            >
              {text.stop}
            </Button>
          ) : null}
          {actions}
        </div>
        {failure}
        <div
          className={cn(
            "bg-muted grid w-full overflow-hidden rounded-lg border",
            size === "fill" ? "min-h-48 flex-1" : "aspect-video",
            state === "person" ? "border-primary ring-primary ring-2" : "border-border",
          )}
        >
          {live ? children : off}
        </div>
      </section>
    );
  },
);
BotComputerPanelView.displayName = "BotComputerPanelView";
