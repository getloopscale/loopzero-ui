import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { PermissionMatrix, type PermissionRule } from "./permission-matrix.js";

const rules: PermissionRule[] = [
  { id: "r1", tool: "Bash", path: "*", decision: "ask", note: "Confirm before running" },
  { id: "r2", tool: "Write", path: "src/**", decision: "allow" },
];

describe("PermissionMatrix", () => {
  it("renders the rules", () => {
    render(<PermissionMatrix rules={rules} />);
    expect(screen.getByText("Bash")).toBeInTheDocument();
    expect(screen.getByText("src/**")).toBeInTheDocument();
  });

  it("cycles a rule's decision when its pill is clicked", async () => {
    const user = userEvent.setup();
    const onDecisionChange = vi.fn();
    render(<PermissionMatrix rules={rules} onDecisionChange={onDecisionChange} />);
    await user.click(screen.getByRole("button", { name: /allow/i }));
    expect(onDecisionChange).toHaveBeenCalledWith("r2", "ask");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<PermissionMatrix rules={rules} />);
  });

  // MEDIUM-003 / T6.7.1: native `<input>` and `<select>` inside the matrix
  // must use the same design-system tokens as Input/Select primitives.
  // This catches drift where someone refactors Input styling and forgets to
  // mirror the same tokens here.
  it("native input + select carry design-system tokens (no drift vs Input/Select)", () => {
    const { container } = render(
      <PermissionMatrix
        rules={rules}
        toolOptions={["bash", "edit"]}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    const pathInput = container.querySelector("input[placeholder]");
    const toolSelect = container.querySelector("select");
    expect(pathInput?.className ?? "").toMatch(/border-muted-foreground/);
    expect(toolSelect?.className ?? "").toMatch(/border-muted-foreground/);
    expect(pathInput?.className ?? "").toMatch(/font-mono/);
    expect(toolSelect?.className ?? "").toMatch(/font-mono/);
    expect(pathInput?.className ?? "").toMatch(/ring/);
  });
});

describe("PermissionMatrix rows and form", () => {
  it("shows the note of a rule", () => {
    render(<PermissionMatrix rules={rules} />);
    expect(screen.getByText("Confirm before running")).toBeInTheDocument();
  });

  it("shows the decision as text, not as a button, when it cannot change", () => {
    render(<PermissionMatrix rules={rules} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("allow")).toBeInTheDocument();
  });

  it("tells the decisions apart and shows why a change failed", async () => {
    const user = userEvent.setup();
    const onDecisionChange = vi.fn().mockRejectedValue(new Error("managed by the admin"));
    render(<PermissionMatrix rules={rules} onDecisionChange={onDecisionChange} />);
    const pill = screen.getByRole("button", { name: "allow" });
    expect(pill).toHaveAccessibleDescription("Write src/**");
    await user.click(pill);
    expect(await screen.findByRole("alert")).toHaveTextContent("managed by the admin");
  });

  it("keeps the path and says why the rule was not added", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn().mockRejectedValue(new Error("the policy is locked"));
    render(<PermissionMatrix rules={rules} toolOptions={["Bash"]} onAdd={onAdd} />);
    await user.type(screen.getByRole("textbox", { name: "Path" }), "docs/**");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("the policy is locked");
    expect(screen.getByRole("textbox", { name: "Path" })).toHaveValue("docs/**");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <PermissionMatrix rules={rules} />
      </I18nProvider>,
    );
    expect(screen.getByText("tillåt")).toBeInTheDocument();
    expect(screen.getByText("2 regler")).toBeInTheDocument();
  });
});
