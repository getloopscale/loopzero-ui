"use client";

import { MoreHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../../lib/cn.js";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { DropdownMenu } from "../../primitives/dropdown-menu/index.js";
import { EmptyState } from "../../primitives/empty-state/index.js";
import { Table } from "../../primitives/table/index.js";
import type { DataTableColumn, DataTableSort } from "./data-table.js";

/** Header row shared by the default and virtualized DataTable bodies. */
export function DataTableHeaderRow<T>(props: {
  columns: DataTableColumn<T>[];
  sort: DataTableSort | null;
  onSortClick: (columnKey: string) => void;
  hasExpandColumn?: boolean;
  hasActionsColumn?: boolean;
}): ReactNode {
  const { columns, sort, onSortClick, hasExpandColumn = false, hasActionsColumn = false } = props;
  const t = useLabels();
  return (
    <Table.Row>
      {hasExpandColumn ? (
        <Table.HeaderCell>
          <span className="sr-only">{t("dataTable.expand")}</span>
        </Table.HeaderCell>
      ) : null}
      {columns.map((col) => {
        const isSortable = col.sortable === true;
        const isActive = sort?.key === col.key;
        return (
          <Table.HeaderCell
            key={col.key}
            align={col.align}
            onSort={isSortable ? () => onSortClick(col.key) : undefined}
            sortDirection={isSortable ? (isActive ? sort?.direction : "none") : undefined}
            style={col.width ? { width: col.width } : undefined}
          >
            {col.label}
          </Table.HeaderCell>
        );
      })}
      {hasActionsColumn ? (
        <Table.HeaderCell>
          <span className="sr-only">{t("dataTable.actions")}</span>
        </Table.HeaderCell>
      ) : null}
    </Table.Row>
  );
}

/** Row-actions dropdown cell shared by both DataTable bodies. */
export function DataTableRowActionsCell(props: { children: ReactNode }): ReactNode {
  const t = useLabels();
  return (
    <Table.Cell align="right">
      <DropdownMenu>
        <DropdownMenu.Trigger
          aria-label={t("dataTable.rowActions")}
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-md",
            "text-muted-foreground hover:bg-muted hover:text-foreground",
            "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
          )}
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end">{props.children}</DropdownMenu.Content>
      </DropdownMenu>
    </Table.Cell>
  );
}

/** What a table without rows shows unless the app passes its own `emptyState`. */
export function DataTableEmpty(props: { emptyState?: ReactNode; className?: string }): ReactNode {
  const t = useLabels();
  return (
    <div data-slot="data-table" className={cn("w-full", props.className)}>
      {props.emptyState ?? (
        <EmptyState
          title={t("dataTable.emptyTitle")}
          description={t("dataTable.emptyDescription")}
        />
      )}
    </div>
  );
}

/** Renders a body cell's content per column definition (shared by both bodies). */
export function renderCellContent<T>(row: T, col: DataTableColumn<T>): ReactNode {
  return col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "");
}
