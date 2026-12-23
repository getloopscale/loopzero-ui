import type { Story } from "@ladle/react";
import { SquarePen } from "lucide-react";
import { useState } from "react";
import {
  ChatMessageContent,
  ChatMessageRoot,
} from "../components/composites/chat-message/chat-message.js";
import { TaskHeader } from "../components/composites/task-header/index.js";
import { ChatThread } from "../components/primitives/chat-thread/chat-thread.js";
import { FolderContextCard } from "../components/primitives/folder-context-card/folder-context-card.js";
import { ProgressChecklist } from "../components/primitives/progress-checklist/progress-checklist.js";
import { ToolCall } from "../components/primitives/tool-call/tool-call.js";
import { ToolResult } from "../components/primitives/tool-result/tool-result.js";
import { FollowUps, ScreenComposer, UserMessage, useFollowUps } from "./screen-composer.js";
import { INSPECTOR_SECTION, ScreenShell, type ScreenView } from "./screen-shell.js";

/**
 * Task running. Someone supervising the agent decides whether to let it go on, so what it is doing
 * now leads, with progress beside it and Stop always in reach.
 */
export default { title: "Screens / Task Running" };

const TASK = "Organize my computer's screenshots into folders by project and date";
const REQUEST =
  "Organize the screenshots folder on my computer. It holds a mix of screen captures and images. Split them into subfolders by what they show.";

const FOLDERS = [
  { name: "hashbot-dashboards", content: "4 screenshots" },
  { name: "youtube-copilot-videos", content: "4 thumbnails" },
  { name: "course-platform", content: "3 screenshots" },
  { name: "ai-news", content: "6 articles" },
  { name: "other", content: "1 screenshot" },
];

export const Default: Story = () => {
  const [prompt, setPrompt] = useState("");
  const [running, setRunning] = useState(true);
  const [view, setView] = useState<ScreenView>("main");
  const [folderOpen, setFolderOpen] = useState(true);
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
      viewLabels={{ main: "Conversation", panel: "Progress 1/3" }}
      panel={
        <div className="divide-border/40 divide-y">
          <ProgressChecklist
            className={INSPECTOR_SECTION}
            title="Progress"
            steps={[
              { id: "1", label: "Create subfolders in screenshots", status: "done" },
              {
                id: "2",
                label: "Move each image to its subfolder",
                status: running ? "running" : "pending",
                progress: 0.4,
              },
              { id: "3", label: "Check the result", status: "pending" },
            ]}
          />
          <FolderContextCard
            className={INSPECTOR_SECTION}
            title="Working folder"
            onEntryClick={(id) => {
              if (id === "folder") setFolderOpen((open) => !open);
            }}
            entries={[
              {
                id: "folder",
                name: "screenshots",
                kind: "folder",
                open: folderOpen,
                children: FOLDERS.map(({ name }) => ({ id: name, name, kind: "folder" })),
              },
            ]}
          />
        </div>
      }
      composer={
        <ScreenComposer
          value={prompt}
          onValueChange={setPrompt}
          placeholder="Tell the agent what to change"
          running={running}
          onStop={() => setRunning(false)}
          onSend={(text) => {
            followUps.add(text, running);
            setRunning(true);
          }}
        />
      }
    >
      <TaskHeader title={TASK} status={running ? "running" : "idle"} />
      <ChatThread>
        <UserMessage text={REQUEST} />
        <ToolCall
          name="bash"
          summary="Ran 2 commands"
          detail={
            <ToolResult variant="code">
              $ ls -la ~/Downloads/screenshots{"\n"}$ identify ~/Downloads/screenshots/*.png
            </ToolResult>
          }
        />
        <ToolCall name="read_file" summary="Read 18 files" />
        <ChatMessageRoot from="assistant">
          <ChatMessageContent variant="flat">
            <p>I looked at all 18 images and am sorting them into these subfolders:</p>
            <ul className="grid gap-2">
              {FOLDERS.map(({ name, content }) => (
                <li key={name} className="flex flex-wrap gap-x-2">
                  <span className="text-code-md font-mono">{name}</span>
                  <span className="text-muted-foreground">{content}</span>
                </li>
              ))}
            </ul>
          </ChatMessageContent>
        </ChatMessageRoot>
        <FollowUps items={followUps.items} />
        {running ? null : (
          <p className="text-body-md text-muted-foreground">
            You stopped this task. Files already moved stay in their subfolders. Send a message to
            go on.
          </p>
        )}
      </ChatThread>
    </ScreenShell>
  );
};
