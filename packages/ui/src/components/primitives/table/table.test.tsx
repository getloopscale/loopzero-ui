import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { Table } from "./table.js";

describe("Table — composition", () => {
  it("renders header and body rows", () => {
    render(
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Date</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>2026-05-23</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByText("Date")).toBeInTheDocument();
    expect(screen.getByText("2026-05-23")).toBeInTheDocument();
  });

  it("empty body does not crash", () => {
    expect(() =>
      render(
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Col</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body />
        </Table>,
      ),
    ).not.toThrow();
  });
});

describe("Table — cell variants", () => {
  it("numeric cell has tabular-nums + font-mono", () => {
    render(
      <table>
        <tbody>
          <tr>
            <Table.Cell numeric data-testid="c">
              42
            </Table.Cell>
          </tr>
        </tbody>
      </table>,
    );
    const cell = screen.getByTestId("c");
    expect(cell.className).toContain("tabular-nums");
    expect(cell.className).toContain("font-mono");
  });

  it("align=right applies text-right", () => {
    render(
      <table>
        <tbody>
          <tr>
            <Table.Cell align="right" data-testid="c">
              42
            </Table.Cell>
          </tr>
        </tbody>
      </table>,
    );
    expect(screen.getByTestId("c").className).toContain("text-right");
  });

  it("density=compact reduces vertical padding", () => {
    render(
      <Table density="compact">
        <Table.Body>
          <Table.Row>
            <Table.Cell data-testid="c">x</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByTestId("c").className).toContain("py-1.5");
  });
});

describe("Table — sortable header", () => {
  it("fires onSort when sortable header clicked", () => {
    const onSort = vi.fn();
    render(
      <table>
        <thead>
          <tr>
            <Table.HeaderCell onSort={onSort}>Date</Table.HeaderCell>
          </tr>
        </thead>
      </table>,
    );
    fireEvent.click(screen.getByRole("button", { name: /date/i }));
    expect(onSort).toHaveBeenCalled();
  });

  it("sortDirection swaps which icon is active (asc/desc)", () => {
    const onSort = vi.fn();
    const { container, rerender } = render(
      <table>
        <thead>
          <tr>
            <Table.HeaderCell onSort={onSort} sortDirection="asc">
              Date
            </Table.HeaderCell>
          </tr>
        </thead>
      </table>,
    );
    let svgs = container.querySelectorAll("svg");
    expect(svgs[0]?.getAttribute("class")).toContain("opacity-100");
    expect(svgs[1]?.getAttribute("class")).toContain("opacity-50");

    rerender(
      <table>
        <thead>
          <tr>
            <Table.HeaderCell onSort={onSort} sortDirection="desc">
              Date
            </Table.HeaderCell>
          </tr>
        </thead>
      </table>,
    );
    svgs = container.querySelectorAll("svg");
    expect(svgs[0]?.getAttribute("class")).toContain("opacity-50");
    expect(svgs[1]?.getAttribute("class")).toContain("opacity-100");
  });

  // EC-4: sortDirection without onSort is ignored
  it("sortDirection without onSort renders static th (no button, no chevrons)", () => {
    const { container } = render(
      <table>
        <thead>
          <tr>
            <Table.HeaderCell sortDirection="asc">Date</Table.HeaderCell>
          </tr>
        </thead>
      </table>,
    );
    expect(container.querySelector("button")).toBeNull();
    expect(container.querySelector("svg")).toBeNull();
  });

  // EC-5: sortDirection="none" + onSort renders both icons dimmed
  it("sortDirection='none' with onSort renders both chevrons dimmed", () => {
    const onSort = vi.fn();
    const { container } = render(
      <table>
        <thead>
          <tr>
            <Table.HeaderCell onSort={onSort} sortDirection="none">
              Date
            </Table.HeaderCell>
          </tr>
        </thead>
      </table>,
    );
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBe(2);
    expect(svgs[0]?.getAttribute("class")).toContain("opacity-50");
    expect(svgs[1]?.getAttribute("class")).toContain("opacity-50");
  });
});

describe("Table — a11y", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Date</Table.HeaderCell>
            <Table.HeaderCell align="right">Amount</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>2026-05-23</Table.Cell>
            <Table.Cell numeric align="right">
              42
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Table.Container", () => {
  function setWidths(scrollWidth: number, clientWidth: number) {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
  }
  const table = (
    <Table.Container>
      <Table>
        <Table.Body>
          <Table.Row>
            <Table.Cell>x</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </Table.Container>
  );

  it("is a named region the keyboard can scroll when the table is wider than it", () => {
    setWidths(900, 300);
    render(<I18nProvider locale="sv">{table}</I18nProvider>);
    expect(screen.getByRole("region", { name: "Tabellens rullningsyta" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    vi.restoreAllMocks();
  });

  it("adds no tab stop or landmark when everything fits", () => {
    setWidths(300, 300);
    render(table);
    expect(screen.queryByRole("region")).toBeNull();
    vi.restoreAllMocks();
  });
});
