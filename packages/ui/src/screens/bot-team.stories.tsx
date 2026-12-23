import type { Story } from "@ladle/react";
import { ArrowLeft, Plus, Settings2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AgentComposer } from "../components/composites/agent-composer/agent-composer.js";
import { ApprovalCard } from "../components/composites/approval-card/approval-card.js";
import { AutopilotSwitch } from "../components/composites/autopilot-switch/index.js";
import { BotMessage } from "../components/composites/bot-message/index.js";
import {
  type BotProfile,
  BotProfileForm,
} from "../components/composites/bot-profile-form/index.js";
import { BotRoster, type BotSummary } from "../components/composites/bot-roster/index.js";
import {
  BotRoutineForm,
  type BotRoutineSchedule,
} from "../components/composites/bot-routine-form/index.js";
import {
  type BotRoutine,
  BotRoutineList,
} from "../components/composites/bot-routine-list/index.js";
import { BotStatus } from "../components/composites/bot-status/index.js";
import { DeleteBotButton } from "../components/composites/delete-bot-button/index.js";
import { NewBotDialog } from "../components/composites/new-bot-dialog/index.js";
import { TeamRulesDialog } from "../components/composites/team-rules-dialog/index.js";
import {
  BotFace,
  type BotFaceLook,
  type BotFaceMood,
} from "../components/primitives/bot-face/index.js";
import { Button } from "../components/primitives/button/index.js";
import { TopNav } from "../components/primitives/topnav/index.js";
import { cn } from "../lib/cn.js";
import { UserMessage } from "./screen-composer.js";

/**
 * Bot team. The owner scans who needs an answer, opens that conversation and decides, so the list
 * and the conversation come first and the settings of a bot stay one switch away.
 */
export default { title: "Screens / Bot Team" };

type Message =
  | { id: string; from: "person"; text: string }
  | { id: string; from: "bot"; text: string; time: string; routine?: string };

interface Bot extends BotSummary {
  face: BotFaceLook;
  profile: BotProfile;
  messages: Message[];
  routines: BotRoutine[];
  /** What the bot asks before it goes on. */
  approval?: string;
}

const bot = (
  handle: string,
  profile: BotProfile,
  rest: Partial<Omit<Bot, "handle" | "profile">> = {},
): Bot => ({
  handle,
  name: profile.name,
  role: profile.role,
  face: profile.face,
  enabled: profile.enabled,
  profile,
  messages: [],
  routines: [],
  ...rest,
});

const TEAM: Bot[] = [
  bot(
    "quill",
    {
      name: "Quill",
      role: "Turns findings into posts",
      voice: "Short and direct, first person",
      instructions: "Open with the finding. Link the source. Never invent a number.",
      face: { shape: "pebble", color: "teal", hair: "flame", hairColor: "blue", item: "pen" },
      enabled: true,
    },
    {
      mood: "waiting",
      lastMessage: "Can I publish it?",
      lastMessageAt: "09:14",
      unread: 1,
      approval: "Background agents, explained in one afternoon",
      messages: [
        { id: "q1", from: "person", text: "Write a post about what Scout found on Friday." },
        {
          id: "q2",
          from: "bot",
          time: "09:14",
          text: "The draft is ready. It opens with the three launches of the week and links each announcement.",
        },
      ],
    },
  ),
  bot(
    "scout",
    {
      name: "Scout",
      role: "Watches the market for news",
      voice: "",
      instructions: "Prefer the original announcement over coverage of it.",
      face: { shape: "round", color: "amber", hair: "sweep", hairColor: "pink", item: "search" },
      enabled: true,
    },
    {
      lastMessage: "Three launches mention background agents",
      lastMessageAt: "08:01",
      routines: [
        {
          id: "news",
          instruction: "Tell me what launched since yesterday",
          schedule: "Every weekday at 08:00",
          timezone: "America/Sao_Paulo",
          lastRun: { state: "done", at: "Today, 08:01" },
        },
      ],
      messages: [
        {
          id: "s1",
          from: "bot",
          time: "08:01",
          routine: "Morning news",
          text: "Three launches mention background agents. Two of them ship today.",
        },
      ],
    },
  ),
  bot("gauge", {
    name: "Gauge",
    role: "Reads the numbers every Monday",
    voice: "",
    instructions: "",
    face: { shape: "flower", color: "amber", eyes: "glasses", item: "chart" },
    enabled: false,
  }),
];

const TEMPLATES = TEAM.map(({ handle, name, role = "", face }) => ({
  id: handle,
  name: `${name} copy`,
  role,
  face,
}));

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function inWords(schedule: BotRoutineSchedule): string {
  switch (schedule.kind) {
    case "hourly":
      return "Every hour";
    case "daily":
      return `Every day at ${schedule.time}`;
    case "weekdays":
      return `Every weekday at ${schedule.time}`;
    case "weekly":
      return `Every ${DAYS[schedule.weekday]} at ${schedule.time}`;
  }
}

const VIEWS = [
  { value: "chat", label: "Chat" },
  { value: "routines", label: "Routines" },
  { value: "profile", label: "Profile" },
];

export const Default: Story = () => {
  const [team, setTeam] = useState(TEAM);
  const [handle, setHandle] = useState("quill");
  // On a narrow window the list and the open bot take turns.
  const [showBot, setShowBot] = useState(false);
  const [view, setView] = useState("chat");
  const [draft, setDraft] = useState("");
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);
  const [autopilot, setAutopilot] = useState(false);
  const [rules, setRules] = useState("Cite the source of every number.\nAsk before you publish.");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const current = team.find((one) => one.handle === handle);
  const update = (target: string, patch: (one: Bot) => Partial<Bot>) =>
    setTeam((all) => all.map((one) => (one.handle === target ? { ...one, ...patch(one) } : one)));

  const say = (target: string, text: string, mood: BotFaceMood = "happy") =>
    update(target, (one) => ({
      mood,
      lastMessage: text,
      lastMessageAt: "now",
      messages: [...one.messages, { id: crypto.randomUUID(), from: "bot", time: "now", text }],
    }));

  function open(next: string) {
    setHandle(next);
    setView("chat");
    setShowBot(true);
    update(next, () => ({ unread: 0 }));
  }

  function send(text: string) {
    if (!current) return;
    update(current.handle, (one) => ({
      mood: "thinking",
      messages: [...one.messages, { id: crypto.randomUUID(), from: "person", text }],
    }));
    setDraft("");
    timer.current = setTimeout(
      () => say(current.handle, "On it. I will write here when it is done."),
      1500,
    );
  }

  function decide(approved: boolean) {
    if (!current) return;
    update(current.handle, () => ({ approval: undefined }));
    say(current.handle, approved ? "Published." : "I kept it as a draft. Tell me what to change.");
  }

  const thinking = current?.mood === "thinking";

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <nav
        aria-label="Team"
        className={cn(
          "w-full shrink-0 flex-col border-border/40 md:flex md:w-80 md:border-r",
          showBot ? "hidden" : "flex",
        )}
      >
        <div className="flex h-14 shrink-0 items-center gap-1 px-4">
          <h1 className="flex-1 font-medium text-title-md">Bots</h1>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Team rules"
            onClick={() => setSettings(true)}
          >
            <Settings2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="New bot"
            onClick={() => setCreating(true)}
          >
            <Plus />
          </Button>
        </div>
        <BotRoster
          className="min-h-0 flex-1 overflow-y-auto p-2"
          bots={team}
          activeHandle={handle}
          onSelect={open}
          emptyAction={
            <Button size="sm" onClick={() => setCreating(true)}>
              New bot
            </Button>
          }
        />
      </nav>

      <main className={cn("min-w-0 flex-1 flex-col md:flex", showBot ? "flex" : "hidden")}>
        {current ? (
          <>
            <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-border/40 border-b px-4 py-2 sm:px-6">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Back to the team"
                className="md:hidden"
                onClick={() => setShowBot(false)}
              >
                <ArrowLeft />
              </Button>
              <BotFace look={current.face} seed={current.handle} size={32} still />
              <h2 className="min-w-0 flex-1 truncate font-medium text-body-md">{current.name}</h2>
              <TopNav.ModeSwitcher
                ariaLabel="View"
                value={view}
                onChange={setView}
                options={VIEWS}
              />
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto grid w-full max-w-3xl gap-8 px-4 py-6 sm:px-6">
                {view === "chat" ? (
                  <>
                    {current.messages.length === 0 ? (
                      <p className="py-12 text-center text-body-md text-muted-foreground">
                        {current.role}
                      </p>
                    ) : null}
                    {current.messages.map((message) =>
                      message.from === "person" ? (
                        <UserMessage key={message.id} text={message.text} />
                      ) : (
                        <BotMessage
                          key={message.id}
                          name={current.name}
                          face={current.face}
                          time={message.time}
                          origin={
                            message.routine ? { kind: "routine", name: message.routine } : undefined
                          }
                          message={{
                            id: message.id,
                            role: "assistant",
                            parts: [{ type: "text", text: message.text }],
                          }}
                        />
                      ),
                    )}
                    {current.approval ? (
                      <ApprovalCard
                        severity="info"
                        title="Publish this post?"
                        request={current.approval}
                        requestedBy={{ name: current.name, face: current.face }}
                        onApprove={() => decide(true)}
                        onDeny={() => decide(false)}
                      />
                    ) : null}
                    {thinking ? (
                      <BotStatus name={current.name} face={current.face} mood="thinking" />
                    ) : null}
                  </>
                ) : null}
                {view === "routines" ? (
                  <>
                    <BotRoutineList
                      routines={current.routines}
                      onRun={(id) =>
                        update(current.handle, (one) => ({
                          routines: one.routines.map((routine) =>
                            routine.id === id
                              ? { ...routine, lastRun: { state: "running" as const } }
                              : routine,
                          ),
                        }))
                      }
                      onEnabledChange={(id, enabled) =>
                        update(current.handle, (one) => ({
                          routines: one.routines.map((routine) =>
                            routine.id === id ? { ...routine, enabled } : routine,
                          ),
                        }))
                      }
                      onRemove={(id) =>
                        update(current.handle, (one) => ({
                          routines: one.routines.filter((routine) => routine.id !== id),
                        }))
                      }
                    />
                    <BotRoutineForm
                      className="border-border border-t pt-6"
                      defaultTimezone="America/Sao_Paulo"
                      onAdd={({ instruction, schedule, timezone }) =>
                        update(current.handle, (one) => ({
                          routines: [
                            ...one.routines,
                            {
                              id: crypto.randomUUID(),
                              instruction,
                              schedule: inWords(schedule),
                              timezone,
                            },
                          ],
                        }))
                      }
                    />
                  </>
                ) : null}
                {view === "profile" ? (
                  <>
                    <BotProfileForm
                      key={current.handle}
                      defaultValue={current.profile}
                      onSave={(profile) =>
                        update(current.handle, () => ({
                          profile,
                          name: profile.name,
                          role: profile.role,
                          face: profile.face,
                          enabled: profile.enabled,
                        }))
                      }
                    />
                    <div className="border-border border-t pt-6">
                      <DeleteBotButton
                        botName={current.name}
                        onDelete={() => {
                          setTeam((all) => all.filter((one) => one.handle !== current.handle));
                          setShowBot(false);
                        }}
                      />
                    </div>
                  </>
                ) : null}
              </div>
            </div>

            {view === "chat" ? (
              <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pt-2 pb-4 sm:px-6">
                {current.enabled === false ? (
                  <p className="text-center text-body-sm text-muted-foreground">
                    {current.name} is off. Turn it on in Profile to talk to it.
                  </p>
                ) : (
                  <AgentComposer
                    value={draft}
                    onValueChange={setDraft}
                    onSubmit={send}
                    placeholder={`Message ${current.name}`}
                    files={team
                      .filter((one) => one.handle !== current.handle)
                      .map(({ handle: id, name, role }) => ({
                        id,
                        label: name,
                        description: role,
                      }))}
                    menuTitles={{ "@": "Bots" }}
                    running={thinking}
                    onStop={() => {
                      clearTimeout(timer.current);
                      update(current.handle, () => ({ mood: "idle" }));
                    }}
                  />
                )}
              </div>
            ) : null}
          </>
        ) : (
          <p className="m-auto p-6 text-body-md text-muted-foreground">
            Pick a bot to open its conversation
          </p>
        )}
      </main>

      <NewBotDialog
        open={creating}
        onOpenChange={setCreating}
        templates={TEMPLATES}
        onCreate={(request) => {
          const source = TEAM.find(
            (one) => request.kind === "template" && one.handle === request.templateId,
          );
          const created = bot(crypto.randomUUID(), {
            name: request.name,
            role:
              request.kind === "description" ? request.description : (source?.profile.role ?? ""),
            voice: source?.profile.voice ?? "",
            instructions: source?.profile.instructions ?? "",
            face: request.face,
            enabled: true,
          });
          setTeam((all) => [...all, created]);
          open(created.handle);
        }}
      />
      <TeamRulesDialog open={settings} onOpenChange={setSettings} rules={rules} onSave={setRules}>
        <AutopilotSwitch
          checked={autopilot}
          onCheckedChange={setAutopilot}
          description={
            autopilot
              ? "Posts go out without waiting for you."
              : "Every post waits for your approval."
          }
        />
      </TeamRulesDialog>
    </div>
  );
};
