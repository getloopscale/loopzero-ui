import type { Story } from "@ladle/react";
import { Download, FileSpreadsheet, SquarePen } from "lucide-react";
import { useState } from "react";
import {
  ChatMessageContent,
  ChatMessageRoot,
} from "../components/composites/chat-message/chat-message.js";
import { TaskHeader } from "../components/composites/task-header/index.js";
import { ArtifactPreview } from "../components/primitives/artifact-preview/artifact-preview.js";
import { Badge } from "../components/primitives/badge/index.js";
import { Button } from "../components/primitives/button/index.js";
import { ChatThread } from "../components/primitives/chat-thread/chat-thread.js";
import { Table } from "../components/primitives/table/index.js";
import { FollowUps, ScreenComposer, useFollowUps } from "./screen-composer.js";
import { ScreenShell, type ScreenView } from "./screen-shell.js";

/**
 * Task completed. Someone receiving a report decides whether they can trust it, so the rows to check
 * come first in the message and are marked in the report beside it.
 */
export default { title: "Screens / Task Completed" };

const TASK = "Create an expense report from receipts";

interface Expense {
  id: string;
  date: string;
  vendor: string;
  category: string;
  amount: number;
  currency: string;
  /** What the agent could not confirm. */
  check?: string;
}

// Sample data.
const EXPENSES: Expense[] = [
  {
    id: "westin",
    date: "2016-10-07",
    vendor: "Westin Bangkok",
    category: "Hotel",
    amount: 4270,
    currency: "THB",
    check: "Currency looks unusual",
  },
  {
    id: "taxi",
    date: "2016-10-16",
    vendor: "Taxi receipt",
    category: "Travel",
    amount: 10,
    currency: "USD",
    check: "Vendor name is unclear",
  },
  {
    id: "marriott",
    date: "2016-11-01",
    vendor: "Beijing Marriott",
    category: "Hotel",
    amount: 1180,
    currency: "CNY",
    check: "Stay may have been in October",
  },
  {
    id: "bakery",
    date: "2016-12-12",
    vendor: "Corner Bakery",
    category: "Meal",
    amount: 12.5,
    currency: "USD",
  },
  {
    id: "gintoneria",
    date: "2016-12-14",
    vendor: "Ping Pong Gintoneria",
    category: "Meal",
    amount: 185,
    currency: "USD",
    check: "Total may be cut off",
  },
  {
    id: "books",
    date: "2016-12-16",
    vendor: "Airport Books",
    category: "Supplies",
    amount: 24,
    currency: "USD",
  },
];

const TO_CHECK = EXPENSES.filter((row) => row.check);

const TOTALS = [...new Set(EXPENSES.map((row) => row.currency))].map((currency) => {
  const rows = EXPENSES.filter((row) => row.currency === currency);
  return {
    currency,
    count: rows.length,
    total: rows.reduce((sum, row) => sum + row.amount, 0),
  };
});

const money = (amount: number) =>
  amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CSV = [
  "date,vendor,category,amount,currency,check",
  ...EXPENSES.map((row) =>
    [row.date, row.vendor, row.category, row.amount, row.currency, row.check ?? ""].join(","),
  ),
].join("\n");

function ExpenseTable() {
  return (
    <Table density="compact">
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Date</Table.HeaderCell>
          <Table.HeaderCell>Vendor</Table.HeaderCell>
          <Table.HeaderCell align="right">Amount</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {EXPENSES.map((row) => (
          <Table.Row key={row.id} className="align-top">
            <Table.Cell className="font-mono whitespace-nowrap tabular-nums">{row.date}</Table.Cell>
            <Table.Cell>
              <p className="break-words">{row.vendor}</p>
              <p className="text-muted-foreground">{row.category}</p>
              {row.check ? <p className="text-warning">Check: {row.check}</p> : null}
            </Table.Cell>
            <Table.Cell align="right" className="font-mono whitespace-nowrap tabular-nums">
              {money(row.amount)} {row.currency}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

function CurrencyTable() {
  return (
    <Table density="compact">
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Currency</Table.HeaderCell>
          <Table.HeaderCell align="right">Items</Table.HeaderCell>
          <Table.HeaderCell align="right">Total</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {TOTALS.map((row) => (
          <Table.Row key={row.currency}>
            <Table.Cell className="font-mono">{row.currency}</Table.Cell>
            <Table.Cell align="right" className="font-mono tabular-nums">
              {row.count}
            </Table.Cell>
            <Table.Cell align="right" className="font-mono tabular-nums">
              {money(row.total)}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

const SHEETS = [
  { id: "expenses", label: "Expenses" },
  { id: "currencies", label: "By currency" },
];

export const ExpenseReport: Story = () => {
  const [prompt, setPrompt] = useState("");
  const [view, setView] = useState<ScreenView>("main");
  const [sheet, setSheet] = useState("expenses");
  const [running, setRunning] = useState(false);
  const followUps = useFollowUps();
  return (
    <ScreenShell
      initialMode="infra"
      sidebar={{
        title: "LoopZero",
        current: TASK,
        sections: [
          { items: [{ label: "New task", icon: SquarePen }] },
          { title: "Recent", items: [{ label: TASK }, { label: "Sales invoices as PDF" }] },
        ],
      }}
      view={view}
      onViewChange={setView}
      viewLabels={{ main: "Conversation", panel: "Report" }}
      panelWidth="half"
      panel={
        <ArtifactPreview
          className="rounded-none border-0"
          title="expense-report.csv"
          source="Google Drive · /Reports"
          toolbar={
            <Button asChild size="sm" variant="secondary">
              <a
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(CSV)}`}
                download="expense-report.csv"
              >
                <Download /> Download
              </a>
            </Button>
          }
          tabs={SHEETS.map(({ id, label }) => (
            <Button
              key={id}
              size="sm"
              variant={sheet === id ? "secondary" : "ghost"}
              aria-pressed={sheet === id}
              onClick={() => setSheet(id)}
            >
              {label}
            </Button>
          ))}
        >
          {sheet === "expenses" ? <ExpenseTable /> : <CurrencyTable />}
        </ArtifactPreview>
      }
      composer={
        <ScreenComposer
          value={prompt}
          onValueChange={setPrompt}
          placeholder="Ask for a change to the report"
          running={running}
          onStop={() => setRunning(false)}
          onSend={(text) => {
            followUps.add(text, running);
            setRunning(true);
          }}
        />
      }
    >
      <TaskHeader title={TASK} status={running ? "running" : "completed"} />
      <ChatThread>
        <ChatMessageRoot from="assistant">
          <ChatMessageContent variant="flat" className="gap-4">
            <p>
              The report has {EXPENSES.length} items. {TO_CHECK.length} of them need a check from
              you before you send it:
            </p>
            <ul className="divide-border/40 border-border/40 divide-y border-y">
              {TO_CHECK.map((row) => (
                <li key={row.id} className="flex items-start gap-3 py-2">
                  <Badge variant="warning" size="sm">
                    Check
                  </Badge>
                  <p className="flex min-w-0 flex-wrap gap-x-3">
                    <span>{row.vendor}</span>
                    <span className="text-muted-foreground">{row.check}</span>
                  </p>
                </li>
              ))}
            </ul>
            <p>The second sheet has the totals by currency.</p>
            <Button
              variant="secondary"
              className="self-start xl:hidden"
              onClick={() => setView("panel")}
            >
              <FileSpreadsheet /> Open report
            </Button>
          </ChatMessageContent>
        </ChatMessageRoot>
        <FollowUps items={followUps.items} />
      </ChatThread>
    </ScreenShell>
  );
};
