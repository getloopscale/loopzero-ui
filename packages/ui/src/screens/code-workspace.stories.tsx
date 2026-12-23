import type { Story } from "@ladle/react";
import { GitBranch, SquarePen } from "lucide-react";
import { useState } from "react";
import { AgentTimeline } from "../components/composites/agent-timeline/agent-timeline.js";
import { PreviewPanel } from "../components/composites/preview-panel/preview-panel.js";
import { Button } from "../components/primitives/button/index.js";
import { ChatThread } from "../components/primitives/chat-thread/chat-thread.js";
import { DiffViewer } from "../components/primitives/diff-viewer/diff-viewer.js";
import { RunStats } from "../components/primitives/run-stats/run-stats.js";
import { RunningTasksPanel } from "../components/primitives/running-tasks-panel/running-tasks-panel.js";
import { TerminalPanel } from "../components/primitives/terminal-panel/terminal-panel.js";
import { TopNav } from "../components/primitives/topnav/index.js";
import type { AgentEvent } from "../types/agent.js";
import { FollowUps, ScreenComposer, UserMessage, useFollowUps } from "./screen-composer.js";
import { ScreenShell, type ScreenView } from "./screen-shell.js";

/**
 * Code workspace. A developer decides whether the change is ready for a pull request, so what the
 * agent did reads on one side and its proof (preview, diff, terminal) on the other.
 */
export default { title: "Screens / Code Workspace" };

const SESSION = "Build the alignment grid demo";

const events: AgentEvent[] = [
  {
    id: "1",
    type: "command",
    label: "Start dev server",
    status: "success",
    timestamp: "9:58:14 PM",
  },
  {
    id: "2",
    type: "file_write",
    label: "Write src/components/PanelGrid.tsx",
    path: "src/components/PanelGrid.tsx",
    diff: { added: 62, removed: 0 },
    status: "success",
    timestamp: "9:58:24 PM",
  },
  {
    id: "3",
    type: "edit",
    label: "Edit AlignmentGrid.tsx",
    path: "src/components/AlignmentGrid.tsx",
    diff: { added: 85, removed: 12 },
    status: "success",
    timestamp: "9:58:42 PM",
  },
  { id: "4", type: "lint", label: "Lint", status: "success" },
  { id: "5", type: "typecheck", label: "Typecheck", status: "success" },
  { id: "6", type: "build", label: "Build", status: "running" },
];

/** Stands in for the page the dev server would render. */
function GridDemo() {
  return (
    <div
      className="grid h-full min-h-48 grid-cols-6 gap-2 p-4"
      aria-label="Alignment grid demo"
      role="img"
    >
      {Array.from({ length: 24 }, (_, cell) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: the cells never move
          key={cell}
          className={cell === 8 ? "bg-primary rounded-md" : "border-border rounded-md border"}
        />
      ))}
    </div>
  );
}

export const Default: Story = () => {
  const [prompt, setPrompt] = useState("");
  const [running, setRunning] = useState(true);
  const [opened, setOpened] = useState(false);
  const [view, setView] = useState<ScreenView>("main");
  const [url, setUrl] = useState("http://localhost:5173/");
  const [reloads, setReloads] = useState(0);
  const followUps = useFollowUps();
  return (
    <ScreenShell
      initialMode="code"
      sidebar={{
        title: "acme-web",
        subtitle: "claude/alignment-grid",
        current: SESSION,
        sections: [
          { items: [{ label: "New session", icon: SquarePen }] },
          {
            title: "Sessions",
            items: [
              { label: SESSION },
              { label: "Integrate API client with retries" },
              { label: "Race condition in upload queue" },
              { label: "Add keyboard shortcuts to command palette" },
            ],
          },
        ],
      }}
      breadcrumbs={<TopNav.Breadcrumbs items={[{ label: "acme-web" }, { label: SESSION }]} />}
      actions={
        <>
          <span className="text-muted-foreground hidden items-center gap-2 font-mono text-xs whitespace-nowrap 2xl:inline-flex">
            <GitBranch className="size-4 shrink-0" aria-hidden="true" />
            claude/alignment-grid into main
          </span>
          <Button size="sm" disabled={opened} onClick={() => setOpened(true)}>
            {opened ? "PR created" : "Create PR"}
          </Button>
        </>
      }
      view={view}
      onViewChange={setView}
      viewLabels={{ main: "Activity", panel: "Changes" }}
      panelWidth="half"
      panel={
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4 xl:min-h-full xl:grid-rows-[minmax(16rem,1fr)_auto_auto]">
          <PreviewPanel
            url={url}
            onUrlChange={setUrl}
            onReload={() => setReloads((count) => count + 1)}
            content={<GridDemo key={reloads} />}
          />
          <DiffViewer
            path="src/components/AlignmentGrid.tsx"
            stats={{ added: 85, removed: 12 }}
            hunks={[
              {
                id: "h1",
                header: "@@ -424,5 +424,5 @@",
                lines: [
                  { kind: "removed", oldNumber: 424, content: "<select stiffness={0.8}" },
                  { kind: "added", newNumber: 424, content: "<select snap={true}" },
                  { kind: "added", newNumber: 425, content: "  bounce={false}" },
                  {
                    kind: "unchanged",
                    oldNumber: 426,
                    newNumber: 426,
                    content: "  align='center'",
                  },
                ],
              },
              {
                id: "h2",
                collapsed: true,
                lines: new Array(38).fill({ kind: "unchanged" }) as never,
              },
            ]}
          />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(2,minmax(0,1fr))]">
            <TerminalPanel
              lines={[
                { id: "1", kind: "command", content: "tsc --noEmit" },
                {
                  id: "2",
                  kind: "stderr",
                  content: "AlignmentGrid.tsx(424,41): Property 'stiffness' is missing…",
                },
                { id: "3", kind: "ok", content: "[vite] error resolved" },
              ]}
            />
            <RunningTasksPanel
              tasks={[
                {
                  id: "1",
                  source: "agent",
                  label: "Verify constraint solver convergence",
                  status: "running",
                },
                { id: "2", source: "bash", label: "npm run dev (background)", status: "running" },
                { id: "3", source: "bash", label: "npx tsc --noEmit", status: "completed" },
              ]}
            />
          </div>
        </div>
      }
      composer={
        <ScreenComposer
          mode="code"
          value={prompt}
          onValueChange={setPrompt}
          placeholder="Ask for a change"
          running={running}
          onStop={() => setRunning(false)}
          onSend={(text) => {
            followUps.add(text, running);
            setRunning(true);
          }}
        />
      }
    >
      <ChatThread>
        <UserMessage text="Build a demo page for the alignment grid. Panels should snap to the grid instead of easing into place." />
        <AgentTimeline
          events={events.map((event) =>
            event.status === "running" && !running
              ? { ...event, label: "Build stopped", status: "pending" as const }
              : event,
          )}
        />
        <RunStats duration="24s" tokens="35.7k" filesChanged={2} />
        <FollowUps items={followUps.items} />
      </ChatThread>
    </ScreenShell>
  );
};
