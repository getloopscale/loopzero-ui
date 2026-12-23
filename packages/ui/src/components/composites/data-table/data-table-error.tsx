"use client";

import { useLabels } from "../../../lib/i18n/use-labels.js";
import { Alert } from "../../primitives/alert/index.js";
import { Button } from "../../primitives/button/index.js";

/** What both DataTable modes show when the data did not load. */
export function DataTableError(props: { error: string; onRetry?: () => void; className?: string }) {
  const { error, onRetry, className } = props;
  const t = useLabels();
  return (
    <Alert
      data-slot="data-table"
      intent="destructive"
      title={t("dataTable.loadError")}
      description={error}
      className={className}
      action={
        onRetry ? (
          <Button size="sm" variant="secondary" onClick={onRetry}>
            {t("dataTable.retry")}
          </Button>
        ) : undefined
      }
    />
  );
}
