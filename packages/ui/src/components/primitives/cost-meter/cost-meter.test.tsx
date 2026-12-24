import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { CostMeter } from "./cost-meter.js";

describe("CostMeter", () => {
  it("renders title and cost in card variant", () => {
    render(<CostMeter cost={4.2} title="Session" />);
    expect(screen.getByText(/Session/i)).toBeInTheDocument();
    expect(screen.getByText(/\$4\.20/)).toBeInTheDocument();
  });

  it("renders compact chip when compact prop set", () => {
    const { container } = render(<CostMeter cost={4.2} budget={50} compact />);
    expect(screen.getByText("$4.20")).toBeInTheDocument();
    expect(container.textContent ?? "").toMatch(/\$50/);
  });

  it("renders progress bar with percent label when budget provided", () => {
    render(<CostMeter cost={25} budget={100} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "25");
    expect(screen.getByText(/25% of budget/)).toBeInTheDocument();
  });

  it("marks over-budget state", () => {
    render(<CostMeter cost={120} budget={100} />);
    expect(screen.getByText(/of budget · over$/)).toBeInTheDocument();
  });

  it("names the budget bar", () => {
    render(<CostMeter cost={25} budget={100} />);
    expect(screen.getByRole("progressbar", { name: "Budget used" })).toBeInTheDocument();
  });

  it("tells how far over the budget the cost is", () => {
    render(<CostMeter cost={120} budget={100} />);
    expect(screen.getByText("120% of budget · over")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("treats any cost as over a budget of zero", () => {
    const { container } = render(<CostMeter cost={5} budget={0} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(container).not.toHaveTextContent(/NaN|Infinity|∞/);
  });

  it("writes the sign of a falling cost", () => {
    render(<CostMeter cost={5} delta={{ value: -12.5, period: "vs last month" }} />);
    expect(screen.getByText(/-\$12\.5/)).toBeInTheDocument();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <CostMeter cost={25} budget={100} />
      </I18nProvider>,
    );
    expect(screen.getByRole("progressbar", { name: "Använd budget" })).toBeInTheDocument();
  });

  it("moves the fill of the budget bar without changing its width", () => {
    render(<CostMeter cost={25} budget={100} />);
    const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
    expect(fill.style.getPropertyValue("--bar-rest")).toBe("75%");
    expect(fill.style.width).toBe("");
  });
});
