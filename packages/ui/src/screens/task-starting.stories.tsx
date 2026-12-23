import type { Story } from "@ladle/react";
import { SquarePen } from "lucide-react";
import { useState } from "react";
import { TaskHeader } from "../components/composites/task-header/index.js";
import { AgentStartingState } from "../components/primitives/agent-starting-state/agent-starting-state.js";
import { ChatThread } from "../components/primitives/chat-thread/chat-thread.js";
import { FolderContextCard } from "../components/primitives/folder-context-card/folder-context-card.js";
import { ProgressChecklist } from "../components/primitives/progress-checklist/progress-checklist.js";
import { FollowUps, ScreenComposer, UserMessage, useFollowUps } from "./screen-composer.js";
import { INSPECTOR_SECTION, ScreenShell, type ScreenView } from "./screen-shell.js";

/**
 * Task starting. Someone who has just handed over a task checks that it was understood and can still
 * stop it, so the request and the starting state come first and the plan sits beside them.
 */
export default { title: "Screens / Task Starting" };

const TASK = "Organize my computer's screenshots into folders by project and date";
const REQUEST =
  "Organize the screenshots folder on my computer. It holds a mix of screen captures and images. Split them into subfolders by what they show.";

export const Default: Story = () => {
  const [prompt, setPrompt] = useState("");
  const [running, setRunning] = useState(true);
  const [view, setView] = useState<ScreenView>("main");
  const followUps = useFollowUps();
  return (
    <ScreenShell
      initialMode="infra"
      sidebar={{
        title: "LoopZero",
        current: TASK,
        sections: [
          { items: [{ label: "New task", icon: SquarePen }] },
          {
            title: "Recent",
            items: [{ label: TASK }, { label: "Identify what a video is about" }],
          },
        ],
      }}
      view={view}
      onViewChange={setView}
      viewLabels={{ main: "Conversation", panel: "Plan" }}
      panel={
        <div className="divide-y divide-border/40">
          <ProgressChecklist
            className={INSPECTOR_SECTION}
            title="Plan"
            steps={[
              { id: "1", label: "Create subfolders in screenshots", status: "pending" },
              { id: "2", label: "Move each image to its subfolder", status: "pending" },
              { id: "3", label: "Check the result", status: "pending" },
            ]}
          />
          <FolderContextCard
            className={INSPECTOR_SECTION}
            title="Working folder"
            entries={[{ id: "folder", name: "screenshots", kind: "folder" }]}
          />
        </div>
      }
      composer={
        <ScreenComposer
          value={prompt}
          onValueChange={setPrompt}
          placeholder="Add a detail to this task"
          running={running}
          onStop={() => setRunning(false)}
          onSend={(text) => {
            followUps.add(text, running);
            setRunning(true);
          }}
        />
      }
    >
      <TaskHeader title={TASK} status={running ? "starting" : "idle"} />
      <ChatThread>
        <UserMessage text={REQUEST} />
        {running ? (
          <AgentStartingState
            label="Starting up…"
            hint="Preparing the local environment and checking permissions."
          />
        ) : (
          <p className="text-body-md text-muted-foreground">
            You stopped this task before it changed any file. Send a message to start it again.
          </p>
        )}
        <FollowUps items={followUps.items} />
      </ChatThread>
    </ScreenShell>
  );
};
