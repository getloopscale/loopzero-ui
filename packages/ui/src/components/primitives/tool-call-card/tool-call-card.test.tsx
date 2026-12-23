import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { ToolCallCard } from "./tool-call-card.js";

describe("ToolCallCard", () => {
  it("renders tool name, target, and status label", () => {
    render(<ToolCallCard tool="Bash" target="tsc --noEmit" status="success" />);
    expect(screen.getByText("Bash")).toBeInTheDocument();
    expect(screen.getByText("tsc --noEmit")).toBeInTheDocument();
    expect(screen.getByLabelText("Completed")).toBeInTheDocument();
  });

  it("does not render an expander when no output is provided", () => {
    render(<ToolCallCard tool="Lint" status="success" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders the output when expanded", async () => {
    const user = userEvent.setup();
    render(
      <ToolCallCard
        tool="Bash"
        target="tsc --noEmit"
        status="failed"
        output={<pre>error TS2304: Cannot find name 'foo'.</pre>}
      />,
    );
    expect(screen.queryByText(/error TS2304/)).toBeNull();
    await user.click(screen.getByRole("button"));
    expect(screen.getByText(/error TS2304/)).toBeInTheDocument();
  });

  it("renders the output expanded by default when defaultExpanded is true", () => {
    render(
      <ToolCallCard
        tool="Bash"
        target="tsc --noEmit"
        status="failed"
        defaultExpanded
        output={<pre>error TS2304</pre>}
      />,
    );
    expect(screen.getByText(/error TS2304/)).toBeInTheDocument();
  });

  it("does not use <header role=button> pattern (T5.4 regression)", () => {
    const { container } = render(
      <ToolCallCard tool="Bash" target="tsc --noEmit" status="success" output={<pre>ok</pre>} />,
    );
    // Header element with role=button is the prohibited pattern (axe + AT
    // confusion). The expander is now a dedicated <button> inside a <div>.
    expect(container.querySelector('header[role="button"]')).toBeNull();
  });

  it("status icon span has role=img so aria-label is valid (T5.4)", () => {
    const { container } = render(<ToolCallCard tool="Bash" status="running" />);
    const statusSpan = container.querySelector('span[role="img"]');
    expect(statusSpan).not.toBeNull();
    expect(statusSpan?.getAttribute("aria-label")).toBe("Running");
  });

  it("has no a11y violations (Test NEW-C from re-audit)", async () => {
    await expectNoA11yViolations(
      <ToolCallCard
        tool="Bash"
        target="tsc --noEmit"
        status="success"
        output={<pre>ok</pre>}
        defaultExpanded
      />,
    );
  });

  it("has no a11y violations when not interactive (no output)", async () => {
    await expectNoA11yViolations(<ToolCallCard tool="Lint" status="running" />);
  });
});

describe("ToolCallCard: names and access", () => {
  it("does not read a tool given as an element as [object Object]", () => {
    render(<ToolCallCard tool={<b>Bash</b>} status="success" output="ok" />);
    expect(screen.getByRole("button", { name: "Expand details" })).toBeInTheDocument();
  });

  it("scrolls the output from the keyboard, in a named region", () => {
    render(<ToolCallCard tool="Bash" status="success" output={<pre>ok</pre>} defaultExpanded />);
    expect(screen.getByRole("region", { name: "Tool output" })).toHaveAttribute("tabindex", "0");
  });

  it("tells queued from skipped by shape", () => {
    render(
      <>
        <ToolCallCard tool="A" status="queued" />
        <ToolCallCard tool="B" status="skipped" />
      </>,
    );
    const shape = (name: string) =>
      screen.getByRole("img", { name }).querySelector("svg")?.innerHTML;
    expect(shape("Queued")).toBeTruthy();
    expect(shape("Queued")).not.toBe(shape("Skipped"));
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <ToolCallCard tool="Bash" status="queued" output="x" />
      </I18nProvider>,
    );
    expect(screen.getByRole("img", { name: "I kö" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Visa detaljer för Bash" })).toBeInTheDocument();
  });
});
