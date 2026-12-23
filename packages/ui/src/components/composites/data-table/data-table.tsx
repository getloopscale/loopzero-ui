"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Fragment, useId, useMemo, useState } from "react";
import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Pagination } from "../../primitives/pagination/index.js";
import { Table } from "../../primitives/table/index.js";
import { DataTableError } from "./data-table-error.js";
import { DataTableLoading } from "./data-table-loading.js";
import {
  DataTableEmpty,
  DataTableHeaderRow,
  DataTableRowActionsCell,
  renderCellContent,
} from "./data-table-parts.js";
import type { DataTableVirtualizedOptions } from "./data-table-virtualized.js";
import { DataTableVirtualizedBody } from "./data-table-virtualized.js";
import { useDataTableSort } from "./use-data-table-sort.js";

/**
 * DataTable — generic, sortable, expandable composite over `<Table>`.
 *
 * Adds operator-grade entity-list patterns on top of the plain Table
 * primitive: sortable headers, sticky header, expandable rows
 * (multi-row by default), row action menus (Dropdown), client-side
 * pagination, loading skeleton rows, empty state. Both sort and
 * pagination support controlled OR uncontrolled mode (consumer
 * passes onSortChange / onPageChange to take over state).
 *
 * `virtualized` mode (M6) renders 10K+ rows over @tanstack/react-virtual.
 * It is mutually exclusive with `pagination` and `expandable` at the type
 * level — a virtualized list is one continuous scroll of fixed-height rows.
 *
 * @example
 *   <DataTable
 *     columns={[
 *       { key: "name", label: "Name", sortable: true },
 *       { key: "status", label: "Status" },
 *     ]}
 *     data={domains}
 *     rowKey={(d) => d.id}
 *     expandable={(d) => d.status === "pending" ? <DnsRecords domain={d} /> : null}
 *     rowActions={(d) => (
 *       <>
 *         <DropdownMenu.Item onSelect={() => editDomain(d)}>Edit</DropdownMenu.Item>
 *         <DropdownMenu.Item onSelect={() => deleteDomain(d)}>Delete</DropdownMenu.Item>
 *       </>
 *     )}
 *   />
 */
export interface DataTableColumn<T> {
  key: string;
  label: ReactNode;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  width?: string;
  render?: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableSort {
  key: string;
  direction: "asc" | "desc";
}

export interface DataTableBaseProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  stickyHeader?: boolean;
  rowActions?: (row: T) => ReactNode;
  defaultSort?: DataTableSort;
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  loading?: boolean;
  /** Why the data did not load. Shown in place of the table. */
  error?: string;
  onRetry?: () => void;
  emptyState?: ReactNode;
  className?: string;
}

/**
 * Discriminated union: the default mode keeps pagination/expandable; the
 * virtualized mode excludes them at the type level (fixed-height single
 * scroll — see DataTableVirtualizedOptions for the documented limitations).
 */
export type DataTableProps<T> = DataTableBaseProps<T> &
  (
    | {
        virtualized?: never;
        expandable?: (row: T) => ReactNode | null;
        expandMode?: "single" | "multiple";
        pagination?: {
          pageSize: number;
          /** Zero-based. The app moves it from `onPageChange`. */
          controlledPage?: number;
          /**
           * Number of pages, for data the app already cut to the controlled page. Without it,
           * `data` is all the rows and the table cuts them.
           */
          pageCount?: number;
          onPageChange?: (page: number) => void;
        } | null;
      }
    | {
        virtualized: DataTableVirtualizedOptions;
        expandable?: never;
        expandMode?: never;
        pagination?: never;
        stickyHeader?: never;
      }
  );

function DataTable<T>(props: DataTableProps<T>): ReactNode {
  if (props.error) {
    const { error, onRetry, className } = props;
    return <DataTableError error={error} onRetry={onRetry} className={className} />;
  }
  if (props.virtualized) {
    return <DataTableVirtualizedBody {...props} virtualized={props.virtualized} />;
  }
  return <DataTableDefaultBody {...props} />;
}

function DataTableDefaultBody<T>(props: DataTableProps<T>): ReactNode {
  const {
    data,
    columns,
    rowKey,
    stickyHeader = true,
    expandable,
    expandMode = "multiple",
    rowActions,
    pagination,
    defaultSort,
    sort: controlledSort,
    onSortChange,
    loading = false,
    emptyState,
    className,
  } = props;

  const t = useLabels();
  const rowId = useId();
  const isControlledPage = pagination?.controlledPage !== undefined;
  const [uncontrolledPage, setUncontrolledPage] = useState(0);

  // EC-9: clamp pageSize to >= 1 to avoid divide-by-zero / infinite render
  const effectivePageSize = Math.max(1, pagination?.pageSize ?? 10);

  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const { sort, handleSort, sortedData } = useDataTableSort({
    data,
    columns,
    defaultSort,
    sort: controlledSort,
    onSortChange,
    // EC-8: sort change resets pagination to page 0
    onUncontrolledSortChange: () => {
      if (!isControlledPage) setUncontrolledPage(0);
    },
  });

  const appCutsPages = isControlledPage && pagination?.pageCount !== undefined;
  const totalPages = appCutsPages
    ? (pagination?.pageCount ?? 1)
    : Math.ceil(sortedData.length / effectivePageSize);
  // The data can shrink under the page the person is on.
  const currentPage = isControlledPage
    ? (pagination?.controlledPage ?? 0)
    : Math.min(uncontrolledPage, Math.max(0, totalPages - 1));

  function handlePageChange(page: number) {
    // Pagination uses 1-indexed; internal state 0-indexed
    const zeroIdx = page - 1;
    if (isControlledPage) {
      pagination?.onPageChange?.(zeroIdx);
    } else {
      setUncontrolledPage(zeroIdx);
    }
  }

  function toggleExpand(key: string) {
    if (expandMode === "single") {
      setExpanded((prev) => (prev.has(key) ? new Set() : new Set([key])));
    } else {
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(key)) {
          next.delete(key);
        } else {
          next.add(key);
        }
        return next;
      });
    }
  }

  const visibleData = useMemo(() => {
    if (!pagination) return sortedData;
    // Rows that fit one page are either all there is or already the controlled page.
    if (appCutsPages || (isControlledPage && sortedData.length <= effectivePageSize))
      return sortedData;
    const start = currentPage * effectivePageSize;
    return sortedData.slice(start, start + effectivePageSize);
  }, [sortedData, pagination, appCutsPages, isControlledPage, currentPage, effectivePageSize]);

  // EC-1 fix: compute colSpan accounting for chevron + actions columns
  const extraCols = (expandable ? 1 : 0) + (rowActions ? 1 : 0);
  const expandedColSpan = columns.length + extraCols;

  // Loading state (EC-7: loading > empty)
  if (loading) {
    return (
      <DataTableLoading
        columns={columns}
        hasExpandColumn={expandable !== undefined}
        hasActionsColumn={rowActions !== undefined}
        stickyHeader={stickyHeader}
        className={className}
      />
    );
  }

  // Empty state (after loading check)
  if (sortedData.length === 0) {
    return <DataTableEmpty emptyState={emptyState} className={className} />;
  }

  return (
    // `Table.Container` has `overflow-x-auto`: a table wider than its container SCROLLS inside it, instead of spilling
    // over the rest of the page. Measured in the consumer: 11 columns produced 1838 px inside
    // 1486 px, and the root was only `w-full` — so the excess escaped and broke the whole screen.
    // It was not one screen's defect: it was this root's, and it reached any consumer with too
    // many columns.
    //
    // The virtualised variant already did this; the non-virtualised one had fallen behind.
    //
    // Declared side effect: with `overflow-x` set to anything other than `visible`, CSS computes
    // `overflow-y` as `auto` — so this `div` becomes a scroll container, and a `stickyHeader` now
    // sticks to it rather than to the viewport. For the header to actually stick, the consumer has
    // to give the container a max height (`className="max-h-[...]"`), which is what makes the
    // vertical scrolling real.
    <Table.Container data-slot="data-table" className={className}>
      <Table>
        <Table.Header className={stickyHeader ? "bg-card sticky top-0 z-10" : undefined}>
          <DataTableHeaderRow
            columns={columns}
            sort={sort}
            onSortClick={handleSort}
            hasExpandColumn={expandable !== undefined}
            hasActionsColumn={rowActions !== undefined}
          />
        </Table.Header>
        <Table.Body>
          {visibleData.map((row) => {
            const key = rowKey(row);
            const expandedContent = expandable ? expandable(row) : null;
            const isExpandable = expandedContent !== null && expandedContent !== undefined;
            const isExpanded = expanded.has(key);
            return (
              <Fragment key={key}>
                <Table.Row>
                  {expandable ? (
                    <Table.Cell>
                      {isExpandable ? (
                        <button
                          type="button"
                          onClick={() => toggleExpand(key)}
                          aria-expanded={isExpanded}
                          aria-controls={isExpanded ? `${rowId}-${key}` : undefined}
                          aria-label={t(
                            isExpanded ? "dataTable.collapseRow" : "dataTable.expandRow",
                          )}
                          className="hover:bg-muted focus-visible:ring-ring -my-0.5 inline-flex size-6 items-center justify-center rounded-md focus-visible:ring-2 focus-visible:outline-none"
                        >
                          {isExpanded ? (
                            <ChevronDown aria-hidden="true" className="size-4" />
                          ) : (
                            <ChevronRight aria-hidden="true" className="size-4" />
                          )}
                        </button>
                      ) : null}
                    </Table.Cell>
                  ) : null}
                  {columns.map((col) => (
                    <Table.Cell key={col.key} align={col.align} className={col.className}>
                      {renderCellContent(row, col)}
                    </Table.Cell>
                  ))}
                  {rowActions ? (
                    <DataTableRowActionsCell>{rowActions(row)}</DataTableRowActionsCell>
                  ) : null}
                </Table.Row>
                {isExpanded && isExpandable ? (
                  <tr id={`${rowId}-${key}`}>
                    <td colSpan={expandedColSpan} className="bg-muted/30 p-4">
                      {expandedContent}
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </Table.Body>
      </Table>
      {pagination && totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-end">
          <Pagination
            currentPage={currentPage + 1}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      ) : null}
    </Table.Container>
  );
}

export { DataTable };
