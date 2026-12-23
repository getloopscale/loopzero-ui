import { forwardRef } from "react";
import type { IconComponent } from "../../../lib/types.js";
import {
  ApprovalCardView,
  type ApprovalCardViewProps,
  type ApprovalSeverity,
} from "./approval-card-view.client.js";

interface ApprovalCardProps extends Omit<ApprovalCardViewProps, "icon"> {
  /** Customise the icon shown in the corner. */
  icon?: IconComponent;
}

/**
 * ApprovalCard — inline pause-and-ask card for an agent stream.
 *
 * Used when the agent wants to perform an action that requires the user's
 * consent (run a destructive command, use a new tool, edit outside the
 * sandbox, etc.). Renders as a bordered card inside the conversation stream,
 * pauses the visual flow, and exposes Deny / Approve / Always-allow actions.
 * An action that returns a promise holds the buttons until it settles, and a
 * rejection shows its message.
 */
const ApprovalCard = forwardRef<HTMLElement, ApprovalCardProps>(({ icon: Icon, ...props }, ref) => (
  <ApprovalCardView ref={ref} icon={Icon ? <Icon className="size-4" /> : undefined} {...props} />
));
ApprovalCard.displayName = "ApprovalCard";

export { ApprovalCard, type ApprovalSeverity };
