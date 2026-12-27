"use client";

import { AlertTriangle, FolderOpen, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";
import type {
  PermissionDecision,
  PermissionOperation,
  PermissionRequest,
} from "../../../types/permission.js";
import { Button } from "../../primitives/button/index.js";
import { Dialog } from "../../primitives/dialog/index.js";

interface PermissionModalLabels {
  /** "Cancel" button. */
  cancel: ReactNode;
  /** "Always allow" tertiary button. */
  always: ReactNode;
  /** "Allow once" primary button. */
  allow: ReactNode;
  /** Inline label rendered before the operation list inside the body card. */
  requestedOps: ReactNode;
}

const OPERATION_LABEL = {
  read: "permissionModal.read",
  write: "permissionModal.write",
  delete: "permissionModal.delete",
} as const satisfies Record<PermissionOperation, MessageKey>;

interface PermissionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: PermissionRequest;
  /**
   * Fires when the user picks a decision. The modal does NOT auto-close;
   * caller decides whether the decision should dismiss the modal. While a
   * returned promise is pending the buttons wait, and a rejection shows its message.
   */
  onDecide: (decision: PermissionDecision) => unknown;
  /** Override the modal title. Defaults to "Allow LoopZero to {ops} files in {path}?". */
  title?: ReactNode;
  /** Override the modal description (body lead text). */
  description?: ReactNode;
  /** Override the verb used for each operation in the default copy. */
  operationLabels?: Partial<Record<PermissionOperation, string>>;
  /** Override button text + inline labels. Useful for i18n. */
  labels?: Partial<PermissionModalLabels>;
}

/**
 * PermissionModal — local-files access prompt built on Dialog.
 *
 * Three actions: Cancel (denied), Always allow, Allow once. Per WIREMOCKS §5,
 * the path is shown in the title (not hidden in body) and destructive
 * operations are listed inline.
 *
 * All visible text can be overridden via `title`, `description`,
 * `operationLabels`, and `labels`. Defaults follow the `I18nProvider`.
 */
function PermissionModal({
  open,
  onOpenChange,
  request,
  onDecide,
  title,
  description,
  operationLabels,
  labels,
}: PermissionModalProps) {
  const t = useLabels();
  const { pending, error, run, clear } = useAsyncAction();
  const opsList =
    request.operations.map((op) => operationLabels?.[op] ?? t(OPERATION_LABEL[op])).join(", ") ||
    t("permissionModal.access");

  // T4.4 (Code Issue 4): Esc / overlay-click previously fired onOpenChange(false)
  // but never onDecide — users saw "Cancel" semantics, app saw silent dismissal.
  // Track whether an explicit button decision happened; if the dialog closes
  // without one, treat it as denied. decidedRef must reset on every fresh open
  // so a rapid close-then-open doesn't carry state forward.
  const decidedRef = useRef(false);
  // A parent that closes the modal itself after a decision never goes through
  // handleOpenChange, so the flag is also cleared whenever the modal opens.
  useEffect(() => {
    if (!open) return;
    decidedRef.current = false;
    clear();
  }, [open, clear]);
  async function handleDecide(decision: PermissionDecision) {
    if (pending) return;
    decidedRef.current = true;
    // A decision that failed was not taken: leaving the modal after it still means denied.
    if (!(await run(() => onDecide(decision)))) decidedRef.current = false;
  }
  function handleOpenChange(next: boolean) {
    const wasDecided = decidedRef.current;
    // Reset BEFORE invoking onDecide so a re-open within the same tick starts
    // clean. Edge case from SF-6: rapid toggle could leave decidedRef=true.
    decidedRef.current = false;
    if (!next && !wasDecided) {
      run(() => onDecide("denied"));
    }
    onOpenChange(next);
  }

  // The path is set in its own style, so the sentence is cut where the path goes.
  const [beforePath, afterPath] = t("permissionModal.title", { operations: opsList }).split(
    "{path}",
  );
  const defaultTitle = (
    <span className="flex items-start gap-2">
      <ShieldAlert
        className="text-warning mt-[calc((1lh-1.25rem)/2)] size-5 shrink-0"
        aria-hidden="true"
      />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {beforePath}
        <code className="bg-muted text-code-md text-foreground rounded-md box-decoration-clone px-1.5 py-0.5 font-mono">
          {request.path}
        </code>
        {afterPath}
      </span>
    </span>
  );

  return (
    <Dialog data-slot="permission-modal" open={open} onOpenChange={handleOpenChange}>
      <Dialog.Content className="max-w-xl">
        <Dialog.Header>
          <Dialog.Title>{title ?? defaultTitle}</Dialog.Title>
          <Dialog.Description>
            {description ?? t("permissionModal.description", { operations: opsList })}
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <div className="border-border/40 bg-muted/40 flex items-start gap-3 rounded-md border p-3">
            <FolderOpen
              className="text-muted-foreground mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="grid min-w-0 gap-1 [overflow-wrap:anywhere]">
              <p className="text-code-sm text-foreground font-mono">{request.path}</p>
              <p className="text-label text-warning flex items-start gap-1.5 font-sans">
                <AlertTriangle
                  className="mt-[calc((1lh-0.75rem)/2)] size-3 shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  {labels?.requestedOps ?? t("permissionModal.requestedOps")} {opsList}
                </span>
              </p>
            </div>
          </div>
          {error !== undefined ? (
            <p role="alert" className="text-body-sm text-destructive mt-3 [overflow-wrap:anywhere]">
              {t("approvalCard.failed", { reason: error })}
            </p>
          ) : null}
          {pending ? (
            <p role="status" className="text-body-sm mt-3">
              {t("approvalCard.sending")}
            </p>
          ) : null}
        </Dialog.Body>
        <Dialog.Footer>
          <Button
            variant="secondary"
            onClick={() => handleDecide("denied")}
            aria-disabled={pending || undefined}
            className="aria-disabled:opacity-50"
          >
            {labels?.cancel ?? t("permissionModal.cancel")}
          </Button>
          <Button
            variant="ghost"
            onClick={() => handleDecide("always_allowed")}
            aria-disabled={pending || undefined}
            className="aria-disabled:opacity-50"
          >
            {labels?.always ?? t("permissionModal.always")}
          </Button>
          <Button
            onClick={() => handleDecide("allowed_once")}
            aria-disabled={pending || undefined}
            className="aria-disabled:opacity-50"
          >
            {labels?.allow ?? t("permissionModal.allow")}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}

export { PermissionModal };
