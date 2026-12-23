"use client";

import * as LabelPrimitive from "@radix-ui/react-label";
import { AlertCircle } from "lucide-react";
import type {
  AriaAttributes,
  ComponentPropsWithoutRef,
  ElementRef,
  HTMLAttributes,
  ReactElement,
  ReactNode,
} from "react";
import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { cn } from "../../../lib/cn.js";

/**
 * FormField — composition wrapper for accessible form rows.
 *
 * Provides context with a generated `id`, so children (Label, Input, Hint,
 * Error) wire themselves via `htmlFor` / `id` / `aria-describedby` without
 * the consumer having to thread IDs manually.
 *
 * Composition:
 *   <FormField>
 *     <FormField.Label required>Email</FormField.Label>
 *     <FormField.Control>
 *       <Input type="email" placeholder="…" />
 *     </FormField.Control>
 *     <FormField.Hint>We never share your email.</FormField.Hint>
 *     <FormField.Error>{error}</FormField.Error>
 *   </FormField>
 *
 * Errors take precedence over hints (only one of them shows at once).
 * `required` on the label also marks the control as required for screen readers.
 */

type FormFieldSize = "sm" | "md" | "lg";
type FormFieldPart = "hint" | "error" | "required";

interface FormFieldContextValue {
  fieldId: string;
  hintId: string;
  errorId: string;
  hasError: boolean;
  size: FormFieldSize;
  /** Parts on the page, so the control never points at an id that is not there. */
  parts: ReadonlySet<FormFieldPart>;
  /** Adds a part while it is mounted. Returns what removes it. */
  register: (part: FormFieldPart) => () => void;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

function useFormField(): FormFieldContextValue {
  const ctx = useContext(FormFieldContext);
  if (!ctx) throw new Error("FormField subcomponents must be inside <FormField>.");
  return ctx;
}

function useFormFieldPart(part: FormFieldPart, present: boolean) {
  const { register } = useFormField();
  useEffect(() => (present ? register(part) : undefined), [register, part, present]);
}

const isEmpty = (children: ReactNode) => Children.toArray(children).length === 0;

interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional explicit id override. */
  id?: string;
  /** Marks the field as invalid; switches Hint → Error and toggles aria. */
  invalid?: boolean;
  /**
   * Size scale propagated to Label / Hint / Error subparts via Context.
   * Default `md` preserves prior behavior. Subparts do NOT accept a `size`
   * prop of their own — use `className` for granular tweaks (EC-8).
   */
  size?: FormFieldSize;
}

const rootGapBySize: Record<FormFieldSize, string> = {
  sm: "gap-1",
  md: "gap-1.5",
  lg: "gap-2",
};

const FormFieldRoot = forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, id: idProp, invalid, size = "md", ...props }, ref) => {
    const auto = useId();
    const fieldId = idProp ?? `field-${auto}`;
    const [parts, setParts] = useState<ReadonlySet<FormFieldPart>>(() => new Set());
    const register = useCallback((part: FormFieldPart) => {
      setParts((current) => new Set(current).add(part));
      return () =>
        setParts((current) => {
          const next = new Set(current);
          next.delete(part);
          return next;
        });
    }, []);
    const ctx = useMemo<FormFieldContextValue>(
      () => ({
        fieldId,
        hintId: `${fieldId}-hint`,
        errorId: `${fieldId}-error`,
        hasError: !!invalid,
        size,
        parts,
        register,
      }),
      [fieldId, invalid, size, parts, register],
    );
    return (
      <FormFieldContext.Provider value={ctx}>
        <div
          data-slot="form-field"
          ref={ref}
          className={cn("grid grid-cols-[minmax(0,1fr)]", rootGapBySize[size], className)}
          {...props}
        />
      </FormFieldContext.Provider>
    );
  },
);
FormFieldRoot.displayName = "FormField";

const labelFontBySize: Record<FormFieldSize, string> = {
  sm: "text-label-caps",
  md: "text-body-sm",
  lg: "text-body-md",
};

const hintFontBySize: Record<FormFieldSize, string> = {
  sm: "text-label-caps",
  md: "text-body-sm",
  lg: "text-body-md",
};

interface FormFieldLabelProps extends ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
  required?: boolean;
}

// Inlined label markup (was importing `<Label>` from sibling primitive).
// BLOCKER-001 / D2: form-field stays in primitives/ but cannot cross-import.
// Uses the same Radix LabelPrimitive primitive that the standalone `<Label>`
// uses, with identical Tailwind tokens — visual parity is preserved.
const FormFieldLabel = forwardRef<ElementRef<typeof LabelPrimitive.Root>, FormFieldLabelProps>(
  ({ className, required, children, ...props }, ref) => {
    const { fieldId, size } = useFormField();
    useFormFieldPart("required", !!required);
    return (
      <LabelPrimitive.Root
        data-slot="form-field-label"
        ref={ref}
        htmlFor={fieldId}
        className={cn(
          "text-foreground inline-flex min-w-0 items-center gap-1 font-sans font-medium [overflow-wrap:anywhere]",
          labelFontBySize[size],
          "peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
          className,
        )}
        {...props}
      >
        {children}
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </LabelPrimitive.Root>
    );
  },
);
FormFieldLabel.displayName = "FormField.Label";

const FormFieldControl = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => {
    const { fieldId, hintId, errorId, hasError, parts } = useFormField();
    const part = hasError ? "error" : "hint";
    const partId = parts.has(part) ? (hasError ? errorId : hintId) : undefined;
    // Children.only enforces exactly one child element (the form control) so we
    // can safely clone it with the wiring props (id + aria-describedby + aria-invalid).
    // The previous implementation spread the element object directly which relied
    // on React's internal `$$typeof` invariant and silently dropped `ref` — the
    // cloneElement path preserves both `ref` and `key`.
    const only = Children.only(children) as ReactElement<AriaAttributes>;
    const described = [only.props?.["aria-describedby"], partId].filter(Boolean).join(" ");
    const cloned = isValidElement(only)
      ? cloneElement(only, {
          id: fieldId,
          "aria-describedby": described || undefined,
          "aria-invalid": hasError || only.props["aria-invalid"],
          "aria-required": parts.has("required") || only.props["aria-required"],
        } as Partial<typeof only.props>)
      : only;
    return (
      <div data-slot="form-field-control" ref={ref} {...props}>
        {cloned}
      </div>
    );
  },
);
FormFieldControl.displayName = "FormField.Control";

const FormFieldHint = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, children, ...props }, ref) => {
    const { hintId, hasError, size } = useFormField();
    const shown = !hasError && !isEmpty(children);
    useFormFieldPart("hint", shown);
    if (!shown) return null;
    return (
      <p
        data-slot="form-field-hint"
        ref={ref}
        id={hintId}
        className={cn(
          "text-muted-foreground [overflow-wrap:anywhere]",
          hintFontBySize[size],
          className,
        )}
        {...props}
      >
        {children}
      </p>
    );
  },
);
FormFieldHint.displayName = "FormField.Hint";

const FormFieldError = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, children, ...props }, ref) => {
    const { errorId, hasError, size } = useFormField();
    const shown = hasError && !isEmpty(children);
    useFormFieldPart("error", shown);
    if (!shown) return null;
    return (
      <p
        data-slot="form-field-error"
        ref={ref}
        id={errorId}
        role="alert"
        className={cn("text-destructive flex items-start gap-1", hintFontBySize[size], className)}
        {...props}
      >
        <AlertCircle className="mt-[calc((1lh-0.875rem)/2)] size-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      </p>
    );
  },
);
FormFieldError.displayName = "FormField.Error";

const FormField = /*#__PURE__*/ Object.assign(FormFieldRoot, {
  Label: FormFieldLabel,
  Control: FormFieldControl,
  Hint: FormFieldHint,
  Error: FormFieldError,
});

export { FormField };
