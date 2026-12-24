import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { ContextWindowBar } from "./context-window-bar.js";

describe("ContextWindowBar", () => {
  it("renders used/total ratio with default label", () => {
    render(<ContextWindowBar used={50000} total={200000} />);
    expect(screen.getByText(/Context/i)).toBeInTheDocument();
    expect(screen.getByText(/50\.0k \/ 200\.0k/)).toBeInTheDocument();
    expect(screen.getByText(/\(25%\)/)).toBeInTheDocument();
  });

  it("uses the warning tone above warnAt threshold", () => {
    const { container } = render(
      <ContextWindowBar used={150000} total={200000} warnAt={0.7} dangerAt={0.9} />,
    );
    expect(container.querySelector(".bg-warning")).not.toBeNull();
  });

  it("uses the destructive tone above dangerAt threshold", () => {
    const { container } = render(
      <ContextWindowBar used={195000} total={200000} warnAt={0.7} dangerAt={0.9} />,
    );
    expect(container.querySelector(".bg-destructive")).not.toBeNull();
  });

  it("hides label and numbers in compact mode but keeps the bar", () => {
    render(<ContextWindowBar used={50} total={100} compact />);
    expect(screen.queryByText(/\(50%\)/)).not.toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
  });

  it("renders an unknown state when total is 0", () => {
    const { container } = render(<ContextWindowBar used={500} total={0} />);
    expect(container.textContent).not.toContain("%");
    expect(container.textContent).toContain("unknown");
    expect(container.querySelector(".bg-destructive")).toBeNull();
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  });

  it("never renders NaN for 0/0", () => {
    const { container } = render(<ContextWindowBar used={0} total={0} />);
    expect(container.textContent).not.toContain("NaN");
  });

  it("uses the primary tone at 72% with the 0.75 default", () => {
    const { container } = render(<ContextWindowBar used={72} total={100} />);
    expect(container.querySelector(".bg-primary")).not.toBeNull();
    expect(container.querySelector(".bg-warning")).toBeNull();
  });

  it("lets pressure decide the tone", () => {
    const { container } = render(<ContextWindowBar used={10} total={100} pressure="critical" />);
    expect(container.querySelector(".bg-destructive")).not.toBeNull();
  });

  it("prefixes the used count with ~ when estimated", () => {
    render(<ContextWindowBar used={1500} total={200000} estimated />);
    expect(screen.getByText(/~1\.5k \/ 200\.0k/)).toBeInTheDocument();
  });

  it("keeps aria-valuenow inside the range when the window is exceeded", () => {
    render(<ContextWindowBar used={250} total={200} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "200");
  });

  it("carries the pressure in more than the color", () => {
    render(<ContextWindowBar used={10} total={100} pressure="critical" />);
    expect(screen.getByRole("img", { name: "Almost full" })).toBeInTheDocument();
  });

  it("does not print NaN when the used count is unknown", () => {
    const { container } = render(<ContextWindowBar used={Number.NaN} total={100} />);
    expect(container).not.toHaveTextContent("NaN");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <ContextWindowBar used={50} total={100} />
      </I18nProvider>,
    );
    expect(screen.getByRole("progressbar")).toHaveAccessibleName(/av kontextfönstret används/);
    expect(screen.getByText("Kontext")).toBeInTheDocument();
  });

  it("moves the fill without changing its width", () => {
    render(<ContextWindowBar used={25} total={100} />);
    const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
    expect(fill.style.getPropertyValue("--bar-rest")).toBe("75%");
    expect(fill.style.width).toBe("");
  });
});
