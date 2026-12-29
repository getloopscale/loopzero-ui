"use client";

import { Check, Lock, Plus, ShieldQuestion, Trash2 } from "lucide-react";
import type { FormEvent, HTMLAttributes, ReactNode } from "react";
import { forwardRef, useId, useRef, useState } from "react";
import { cn } from "../../../lib/cn.js";
import type { MessageKey } from "../../../lib/i18n/i18n.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { useAsyncAction } from "../../../lib/use-async-action.js";

export type PermissionDecisionKind = "allow" | "ask" | "deny";

export interface PermissionRule {
  id: string;
  /** Tool the rule applies to. Use "*" for any. */
  tool: string;
  /** Glob path it applies to. Use "*" for any. */
  path: string;
  decision: PermissionDecisionKind;
  /** Optional rationale shown as helper text. */
  note?: string;
}

interface PermissionMatrixProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  rules: PermissionRule[];
  /** Heading of the grid. `null` hides it. @default "Permissions" */
  title?: ReactNode;
  /**
   * Available tools shown in the add form. Pass `undefined` (or omit) — or an
   * empty array — to hide the add form entirely. The form only renders when
   * `onAdd` is provided AND `toolOptions` has at least one entry.
   */
  toolOptions?: string[];
  /** The path clears when it resolves. A rejection keeps it and shows its message. */
  onAdd?: (rule: Omit<PermissionRule, "id">) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
  onDecisionChange?: (id: string, decision: PermissionDecisionKind) => void | Promise<void>;
}

const DECISION_CLASS: Record<PermissionDecisionKind, string> = {
  allow: "text-success border-success/40",
  ask: "text-warning border-warning/40",
  deny: "text-destructive border-destructive/40",
};

const DECISION_LABEL = {
  allow: "permissionMatrix.allow",
  ask: "permissionMatrix.ask",
  deny: "permissionMatrix.deny",
} as const satisfies Record<PermissionDecisionKind, MessageKey>;

const DECISION_ICON: Record<PermissionDecisionKind, ReactNode> = {
  allow: <Check className="size-3.5" aria-hidden="true" />,
  ask: <ShieldQuestion className="size-3.5" aria-hidden="true" />,
  deny: <Lock className="size-3.5" aria-hidden="true" />,
};

const cycle = (cur: PermissionDecisionKind): PermissionDecisionKind =>
  cur === "allow" ? "ask" : cur === "ask" ? "deny" : "allow";

type RowProps = { rule: PermissionRule } & Pick<
  PermissionMatrixProps,
  "onRemove" | "onDecisionChange"
>;

function PermissionRow({ rule, onRemove, onDecisionChange }: RowProps) {
  const t = useLabels();
  const nameId = useId();
  const { pending, error, run } = useAsyncAction();
  const pill = cn(
    "bg-card text-label-caps inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono tracking-normal",
    DECISION_CLASS[rule.decision],
  );
  const decision = (
    <>
      {DECISION_ICON[rule.decision]}
      {t(DECISION_LABEL[rule.decision])}
    </>
  );
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
      <span
        id={nameId}
        className="text-code-sm flex min-w-0 grow basis-40 flex-wrap gap-x-3 font-mono"
      >
        <span className="text-foreground w-28 max-w-full">{rule.tool}</span>{" "}
        <span className="text-muted-foreground min-w-0 grow basis-32">{rule.path}</span>
      </span>
      <span className="ml-auto flex items-center gap-3">
        {onDecisionChange ? (
          <button
            type="button"
            onClick={() => run(() => onDecisionChange(rule.id, cycle(rule.decision)))}
            aria-describedby={nameId}
            aria-disabled={pending || undefined}
            className={cn(
              pill,
              "focus-visible:ring-ring transition-colors hover:border-current focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60",
            )}
          >
            {decision}
          </button>
        ) : (
          <span className={pill}>{decision}</span>
        )}
        {onRemove ? (
          <button
            type="button"
            onClick={() => run(() => onRemove(rule.id))}
            aria-label={t("permissionMatrix.remove", { tool: rule.tool, path: rule.path })}
            aria-disabled={pending || undefined}
            className="text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:ring-ring inline-grid size-7 shrink-0 place-items-center rounded-md focus-visible:ring-2 focus-visible:outline-none aria-disabled:opacity-60"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </span>
      {rule.note ? (
        <p className="text-body-sm text-muted-foreground basis-full">{rule.note}</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-body-sm text-destructive basis-full">
          {t("cardAction.failed", { reason: error })}
        </p>
      ) : null}
    </li>
  );
}

/**
 * PermissionMatrix — tool × path × decision grid for fine-grained access
 * control. Used as the "permissions" tab in the agent settings.
 *
 * One PermissionRule per row. Click the decision pill to cycle Allow → Ask → Deny.
 *
 * Design decision (2026-05-14): PermissionMatrix stays in `primitives/`
 * — not `composites/` — even though it renders inputs and a select. The native
 * `<input>` / `<select>` elements use LoopZero design tokens directly (border-muted-foreground,
 * ring, font-mono) so visual parity with `Input` / `Select` primitives is
 * preserved. Reason for keeping it primitive: a consumer installing
 * `permission-matrix` from the registry gets a single self-contained file with
 * no transitive LoopZero dependencies — opposite trade-off from `EnvVarEditor`
 * which is intentionally a composite. Both shapes are valid; we ship one of
 * each so consumers can pick the dependency profile that fits their app.
 */
const PermissionMatrix = forwardRef<HTMLDivElement, PermissionMatrixProps>(
  ({ className, rules, title, toolOptions, onAdd, onRemove, onDecisionChange, ...props }, ref) => {
    const t = useLabels();
    const heading = title === undefined ? t("permissionMatrix.title") : title;
    const { pending, error, run } = useAsyncAction();
    const pathRef = useRef<HTMLInputElement>(null);
    const [newTool, setNewTool] = useState(toolOptions?.[0] ?? "*");
    const [newPath, setNewPath] = useState("");
    const [newDecision, setNewDecision] = useState<PermissionDecisionKind>("ask");

    const submit = async (submitted: FormEvent) => {
      submitted.preventDefault();
      if (!newPath.trim() || pending) return;
      const added = await run(() =>
        onAdd?.({ tool: newTool, path: newPath.trim(), decision: newDecision }),
      );
      if (!added) return;
      setNewPath("");
      // The Add button turns off with an empty path, and would drop the focus.
      pathRef.current?.focus();
    };

    return (
      <section
        data-slot="permission-matrix"
        ref={ref}
        className={cn(
          "border-border bg-card rounded-xl border [overflow-wrap:anywhere]",
          className,
        )}
        {...props}
      >
        {heading ? (
          <header className="border-border flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b px-4 py-3">
            <h3 className="font-display text-title-md min-w-0 tracking-tight">{heading}</h3>
            {rules.length > 0 ? (
              <span className="text-label text-muted-foreground">
                {t("permissionMatrix.count", { count: rules.length })}
              </span>
            ) : null}
          </header>
        ) : null}

        {onAdd && toolOptions && toolOptions.length > 0 ? (
          <form className="border-border flex flex-wrap gap-2 border-b px-4 py-3" onSubmit={submit}>
            <select
              value={newTool}
              onChange={(e) => setNewTool(e.target.value)}
              aria-label={t("permissionMatrix.tool")}
              className="border-muted-foreground/35 bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] min-w-0 grow basis-32 rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              <option value="*">{t("permissionMatrix.anyTool")}</option>
              {toolOptions.map((tool) => (
                <option key={tool} value={tool}>
                  {tool}
                </option>
              ))}
            </select>
            <input
              ref={pathRef}
              type="text"
              value={newPath}
              onChange={(e) => setNewPath(e.target.value)}
              placeholder={t("permissionMatrix.pathPlaceholder")}
              aria-label={t("permissionMatrix.path")}
              readOnly={pending}
              className="border-muted-foreground/35 bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] min-w-0 grow-[2] basis-52 rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            />
            <select
              value={newDecision}
              onChange={(e) => setNewDecision(e.target.value as PermissionDecisionKind)}
              aria-label={t("permissionMatrix.decision")}
              className="border-muted-foreground/35 bg-card text-code-sm focus-visible:ring-ring h-[var(--loopscale-control-h,2.25rem)] min-w-0 rounded-md border px-[var(--loopscale-control-px,0.5rem)] font-mono focus-visible:ring-2 focus-visible:outline-none"
            >
              {(["allow", "ask", "deny"] as const).map((decision) => (
                <option key={decision} value={decision}>
                  {t(DECISION_LABEL[decision])}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!newPath.trim()}
              aria-disabled={pending || undefined}
              className="bg-foreground text-label text-background hover:bg-foreground/90 focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-[var(--loopscale-control-h,2.25rem)] items-center gap-1 rounded-md px-[var(--loopscale-control-px,0.75rem)] font-sans focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50 aria-disabled:opacity-60"
            >
              <Plus className="size-3.5 shrink-0" aria-hidden="true" /> {t("permissionMatrix.add")}
            </button>
            {error ? (
              <p role="alert" className="text-body-sm text-destructive basis-full">
                {t("permissionMatrix.addFailed", { reason: error })}
              </p>
            ) : null}
          </form>
        ) : null}

        <ul className="divide-border divide-y">
          {rules.map((rule) => (
            <PermissionRow
              key={rule.id}
              rule={rule}
              {...(onDecisionChange ? { onDecisionChange } : {})}
              {...(onRemove ? { onRemove } : {})}
            />
          ))}
          {rules.length === 0 ? (
            <li className="text-body-sm text-muted-foreground px-4 py-8 text-center font-sans">
              {t("permissionMatrix.empty")}
            </li>
          ) : null}
        </ul>
      </section>
    );
  },
);
PermissionMatrix.displayName = "PermissionMatrix";

export { PermissionMatrix };
