import { Pencil } from "lucide-react";
import { forwardRef } from "react";
import type { IconComponent } from "../../../lib/types.js";
import { IntentSelectorView, type IntentSelectorViewProps } from "./intent-selector-view.client.js";

export interface IntentOption {
  id: string;
  label: string;
  /** Optional one-liner shown below the label in the menu. */
  description?: string;
  /** Optional icon — defaults to a pencil for the trigger if none. */
  icon?: IconComponent;
  /**
   * Optional class override for the icon chip in `tiles` layout (e.g. a distinct
   * hue per build-intent). Defaults to `bg-primary/15 text-primary`.
   */
  tileClassName?: string;
}

interface IntentSelectorProps extends Omit<IntentSelectorViewProps, "options"> {
  options: IntentOption[];
}

/**
 * IntentSelector — chip dropdown for picking the agent's intent for the next
 * turn (e.g. edit / plan / review). Mirrors ModelSelector: pill trigger +
 * Radix DropdownMenu of options with description and a check on the active.
 */
const IntentSelector = forwardRef<HTMLButtonElement, IntentSelectorProps>(
  ({ options, ...props }, ref) => (
    <IntentSelectorView
      ref={ref}
      options={options.map(({ icon: Icon = Pencil, ...option }) => ({ ...option, icon: <Icon /> }))}
      {...props}
    />
  ),
);
IntentSelector.displayName = "IntentSelector";

export { IntentSelector };
