/** What an app writes in a Server Component: no `"use client"`, and icons given as components. */
import { File } from "lucide-react";
import { createElement as h } from "react";
import * as ui from "../../dist/index.js";
import { Dialog } from "../../dist/primitives/dialog/index.js";
import { Sheet } from "../../dist/primitives/sheet/index.js";
import { TopNav } from "../../dist/primitives/topnav/index.js";

/** An icon of the app, which a client component cannot receive from the server. */
const Icon = (props) => h("svg", { ...props, "data-app-icon": "" });

const user = { id: "u", role: "user", parts: [{ type: "text", text: "Hello" }] };
const bot = { handle: "kai", name: "Kai", unread: 3 };

export const cases = {
  AgentStream: () => h(ui.AgentStream, { items: [{ kind: "message", id: "u", message: user }] }),
  AgentToolRenderer: () =>
    h(ui.AgentToolRenderer, {
      part: { type: "tool-x", toolCallId: "1", state: "output-available", output: "ok" },
      classifyTool: ui.defaultClassifyTool,
    }),
  ApprovalCard: () => h(ui.ApprovalCard, { title: "Run?", request: "ls", icon: Icon }),
  BotComputerPanel: () =>
    h(ui.BotComputerPanel, {
      botName: "Kai",
      state: "off",
      labels: { open: (name) => `Open ${name}` },
    }),
  BotMessage: () =>
    h(ui.BotMessage, {
      name: "Kai",
      message: user,
      origin: { kind: "bot", name: "Lia" },
      labels: { bot: (name) => `For ${name}` },
    }),
  BotRoster: () =>
    h(ui.BotRoster, { bots: [bot], labels: { unread: (count) => `${count} waiting` } }),
  BotRosterItem: () => h(ui.BotRosterItem, { bot, labels: { unread: (n) => `${n} waiting` } }),
  CapabilityIndicator: () =>
    h(ui.CapabilityIndicator, {
      capabilities: [
        { ...ui.capabilityPresets.read, hint: "In this folder" },
        { id: "x", label: "Mine", icon: Icon },
      ],
    }),
  CreatedFilesCard: () =>
    h(ui.CreatedFilesCard, { files: [{ id: "a", name: "a.ts", icon: Icon }] }),
  DiffViewer: () =>
    h(ui.DiffViewer, { path: "a.ts", hunks: ui.parseUnifiedDiffToHunks("@@ -1 +1 @@\n-a\n+b\n") }),
  FolderContextCard: () =>
    h(ui.FolderContextCard, { entries: [{ id: "a", name: "a", kind: "file", icon: File }] }),
  IntentSelector: () =>
    h(ui.IntentSelector, { value: "a", options: [{ id: "a", label: "Edit", icon: Icon }] }),
  ModelCard: () =>
    h(ui.ModelCard, {
      model: {
        id: "m",
        name: "M",
        vendor: "V",
        contextWindow: 200_000,
        maxOutput: 8000,
        capabilities: [{ ...ui.modelCapabilityPresets.vision, enabled: true }],
      },
    }),
  Pagination: () => h(ui.Pagination, { page: 1, pageCount: ui.computePageRange(1, 9).length }),
  ToolsList: () => h(ui.ToolsList, { tools: [{ id: "t", name: "t", icon: Icon }] }),
  UsageMeter: () =>
    h(ui.UsageMeter, {
      metrics: [{ label: "Tokens", value: 1, max: 2, formatter: (value) => `${value} used` }],
    }),
  Dialog: () => h(Dialog, null, h(Dialog.Content, null, h(Dialog.Title, null, "Title"))),
  Sheet: () => h(Sheet, null, h(Sheet.Content, null, h(Sheet.Title, null, "Title"))),
  TopNav: () => h(TopNav, null, h(TopNav.Left, null, "Brand")),
};
