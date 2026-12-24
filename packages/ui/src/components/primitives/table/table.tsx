"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";

/**
 * Table — semantic data table primitive with sub-components.
 *
 * Composition:
 *   <Table density="default">
 *     <Table.Header>
 *       <Table.Row>
 *         <Table.HeaderCell>Date</Table.HeaderCell>
 *         <Table.HeaderCell align="right">Amount</Table.HeaderCell>
 *       </Table.Row>
 *     </Table.Header>
 *     <Table.Body>
 *       <Table.Row>
 *         <Table.Cell>2026-05-23</Table.Cell>
 *         <Table.Cell align="right" numeric>$ 42.00</Table.Cell>
 *       </Table.Row>
 *     </Table.Body>
 *   </Table>
 *
 * density propagates via Context so Cells pick up vertical padding without
 * prop drilling. Sub-components are attached as static properties on the
 * root (`Table.Header`, etc.) — single import surface.
 *
 * A table wider than its page goes inside `Table.Container`, which scrolls it sideways. The table
 * does not bring one along because a sticky header sticks to the nearest scrolling ancestor.
 *
 * Sortable header: pass `onSort` + `sortDirection`. The HeaderCell renders
 * the sort affordance (ChevronUp/ChevronDown) and triggers the consumer
 * callback. `sortDirection` without `onSort` is a no-op (header stays
 * static); `sortDirection="none"` with `onSort` shows a dimmed affordance.
 */

type TableDensity = "default" | "compact";
type AlignKind = "left" | "center" | "right";
type SortDirection = "asc" | "desc" | "none";

const TableDensityContext = createContext<TableDensity>("default");

const alignClass: Record<AlignKind, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  density?: TableDensity;
}

const Root = forwardRef<HTMLTableElement, TableProps>(
  ({ className, density = "default", children, ...props }, ref) => (
    <TableDensityContext.Provider value={density}>
      <table
        data-slot="table"
        ref={ref}
        className={cn("text-body-sm w-full border-collapse font-sans", className)}
        {...props}
      >
        {children}
      </table>
    </TableDensityContext.Provider>
  ),
);
Root.displayName = "Table";

/**
 * Table.Container — scrolls a table that is wider or taller than it. Only while there is something
 * to scroll it is a named region that takes focus, so the arrow keys reach every column.
 */
const Container = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => {
    const t = useLabels();
    const [region, setRegion] = useState<HTMLElement | null>(null);
    const [scrolls, setScrolls] = useState(false);
    useImperativeHandle(ref, () => region as HTMLElement, [region]);

    // No dependencies: new rows or columns change the size of the content, not of the region.
    useEffect(() => {
      if (!region) return;
      const measure = () =>
        setScrolls(
          region.scrollWidth > region.clientWidth + 1 ||
            region.scrollHeight > region.clientHeight + 1,
        );
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      observer.observe(region);
      return () => observer.disconnect();
    });

    return (
      <div
        data-slot="table-container"
        ref={setRegion}
        {...(scrolls ? { role: "region", tabIndex: 0, "aria-label": t("table.scrollArea") } : null)}
        className={cn(
          "relative w-full overflow-x-auto",
          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
          className,
        )}
        {...props}
      />
    );
  },
);
Container.displayName = "Table.Container";

const Header = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead
      data-slot="table-header"
      ref={ref}
      className={cn(
        "border-border/40 text-label-caps text-muted-foreground border-b font-mono tracking-wider uppercase",
        className,
      )}
      {...props}
    />
  ),
);
Header.displayName = "Table.Header";

const Body = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody
      data-slot="table-body"
      ref={ref}
      className={cn("text-foreground", className)}
      {...props}
    />
  ),
);
Body.displayName = "Table.Body";

const Row = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      data-slot="table-row"
      ref={ref}
      className={cn(
        "border-border/20 hover:bg-muted/40 border-b transition-colors last:border-0",
        className,
      )}
      {...props}
    />
  ),
);
Row.displayName = "Table.Row";

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: AlignKind;
  numeric?: boolean;
}

const Cell = forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, align = "left", numeric, children, ...props }, ref) => {
    const density = useContext(TableDensityContext);
    return (
      <td
        data-slot="table-cell"
        ref={ref}
        className={cn(
          "px-3",
          density === "compact" ? "py-1.5" : "py-3",
          alignClass[align],
          numeric && "font-mono tabular-nums",
          className,
        )}
        {...props}
      >
        {children}
      </td>
    );
  },
);
Cell.displayName = "Table.Cell";

export interface TableHeaderCellProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: AlignKind;
  /** When provided, header becomes a sort trigger. */
  onSort?: () => void;
  /** Current sort state for this column. */
  sortDirection?: SortDirection;
}

const HeaderCell = forwardRef<HTMLTableCellElement, TableHeaderCellProps>(
  ({ className, align = "left", onSort, sortDirection = "none", children, ...props }, ref) => {
    const sortAffordance =
      onSort !== undefined ? (
        <span className="text-foreground ml-1 inline-flex shrink-0 flex-col">
          <ChevronUp
            aria-hidden="true"
            className={cn("-mb-1 size-3", sortDirection === "asc" ? "opacity-100" : "opacity-50")}
          />
          <ChevronDown
            aria-hidden="true"
            className={cn("size-3", sortDirection === "desc" ? "opacity-100" : "opacity-50")}
          />
        </span>
      ) : null;

    const ariaSort: ThHTMLAttributes<HTMLTableCellElement>["aria-sort"] =
      onSort === undefined
        ? undefined
        : sortDirection === "asc"
          ? "ascending"
          : sortDirection === "desc"
            ? "descending"
            : "none";

    return (
      <th
        data-slot="table-header-cell"
        ref={ref}
        scope="col"
        aria-sort={ariaSort}
        className={cn(
          "px-3 py-2.5 font-medium",
          alignClass[align],
          align === "right" && "[&_button]:justify-end",
          className,
        )}
        {...props}
      >
        {onSort !== undefined ? (
          <button
            type="button"
            onClick={onSort}
            className={cn(
              "-my-0.5 inline-flex min-h-6 items-center gap-1 rounded-sm",
              "text-label-caps tracking-wider uppercase",
              "hover:text-foreground transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
            )}
          >
            {children}
            {sortAffordance}
          </button>
        ) : (
          children
        )}
      </th>
    );
  },
);
HeaderCell.displayName = "Table.HeaderCell";

type TableRoot = typeof Root & {
  Container: typeof Container;
  Header: typeof Header;
  Body: typeof Body;
  Row: typeof Row;
  Cell: typeof Cell;
  HeaderCell: typeof HeaderCell;
};

const Table: TableRoot = Object.assign(Root, { Container, Header, Body, Row, Cell, HeaderCell });

export { Table };
