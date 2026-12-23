import type { Story } from "@ladle/react";
import { ArrowLeft, LayoutGrid, Plus, Settings2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AgentComposer } from "../components/composites/agent-composer/agent-composer.js";
import { ApprovalCard } from "../components/composites/approval-card/approval-card.js";
import { AutopilotSwitch } from "../components/composites/autopilot-switch/index.js";
import { BotGallery, type GalleryBot } from "../components/composites/bot-gallery/index.js";
import { type BotMemory, BotMemoryList } from "../components/composites/bot-memory-list/index.js";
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
import {
  type BotWorkItem,
  BotWorkReceipt,
} from "../components/composites/bot-work-receipt/index.js";
import { DeleteBotButton } from "../components/composites/delete-bot-button/index.js";
import { NewBotDialog } from "../components/composites/new-bot-dialog/index.js";
import { TeamRulesDialog } from "../components/composites/team-rules-dialog/index.js";
import {
  BotFace,
  type BotFaceLook,
  type BotFaceMood,
  botFaceForDepartment,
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
  | { id: string; from: "bot"; text: string; time: string; routine?: string }
  | {
      id: string;
      from: "receipt";
      text: string;
      time: string;
      items: BotWorkItem[];
      undone?: boolean;
    };

interface Bot extends BotSummary {
  face: BotFaceLook;
  profile: BotProfile;
  messages: Message[];
  routines: BotRoutine[];
  memories: BotMemory[];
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
  memories: [],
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
      memories: [
        {
          id: "voice",
          text: "Posts are short and never use exclamation marks.",
          source: "Conversation about the launch",
          learnedAt: "12 Dec",
        },
        { id: "friday", text: "Ask before publishing on a Friday.", learnedAt: "9 Dec" },
      ],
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
          startsOn: "schedule",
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
        {
          id: "s2",
          from: "receipt",
          time: "08:01",
          text: "Saved 4 sources",
          items: [
            { id: "a", label: "Launch announcement", href: "https://example.com/launch" },
            { id: "b", label: "Release notes", href: "https://example.com/notes" },
            { id: "c", label: "Pricing page", href: "https://example.com/pricing" },
            { id: "d", label: "Interview with the team", href: "https://example.com/interview" },
          ],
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

const READY_MADE: GalleryBot[] = (
  [
    ["Patch", "engineering", "Reproduces bug reports and opens a pull request with the fix"],
    ["Sentry", "engineering", "Watches the build and says what broke it"],
    ["Ringer", "sales", "Qualifies new leads and books the call"],
    ["Pixel", "design", "Checks screens against the brand and marks what is off"],
    ["Tally", "finance", "Files receipts and closes the monthly report"],
    ["Inbox", "support", "Answers common questions and passes on the hard ones"],
    ["Tempo", "operations", "Runs the weekly checklist and chases what is late"],
  ] as const
).map(([name, department, role]) => ({
  id: name.toLowerCase(),
  name,
  role,
  author: "LoopScale",
  category: department.replace(/^./, (letter) => letter.toUpperCase()),
  face: botFaceForDepartment(department, name.toLowerCase()),
}));

const EVENTS = [
  { id: "mail", label: "An email arrives" },
  { id: "review", label: "A pull request opens" },
];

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
  const [browsing, setBrowsing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);
  const [autopilot, setAutopilot] = useState(false);
  const [rules, setRules] = useState("Cite the source of every number.\nAsk before you publish.");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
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
    setBrowsing(false);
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
    <div className="bg-background text-foreground flex h-dvh overflow-hidden">
      <nav
        aria-label="Team"
        className={cn(
          "border-border/40 w-full shrink-0 flex-col md:flex md:w-80 md:border-r",
          showBot ? "hidden" : "flex",
        )}
      >
        <div className="flex h-14 shrink-0 items-center gap-1 px-4">
          <h1 className="text-title-md flex-1 font-medium">Bots</h1>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Ready-made bots"
            aria-pressed={browsing}
            onClick={() => {
              setBrowsing(true);
              setShowBot(true);
            }}
          >
            <LayoutGrid />
          </Button>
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
          activeHandle={browsing ? undefined : handle}
          onSelect={open}
          emptyAction={
            <Button size="sm" onClick={() => setCreating(true)}>
              New bot
            </Button>
          }
        />
      </nav>

      <main className={cn("min-w-0 flex-1 flex-col md:flex", showBot ? "flex" : "hidden")}>
        {browsing ? (
          <>
            <header className="border-border/40 flex min-h-14 shrink-0 items-center gap-3 border-b px-4 py-2 sm:px-6">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Back to the team"
                className="md:hidden"
                onClick={() => {
                  setBrowsing(false);
                  setShowBot(false);
                }}
              >
                <ArrowLeft />
              </Button>
              <h2 className="text-body-md font-medium">Ready-made bots</h2>
            </header>
            <BotGallery
              className="mx-auto w-full max-w-5xl flex-1 content-start overflow-y-auto px-4 py-6 sm:px-6"
              bots={READY_MADE.map((one) => ({
                ...one,
                added: team.some((member) => member.handle === one.id),
              }))}
              onAdd={(id) => {
                const picked = READY_MADE.find((one) => one.id === id);
                if (!picked?.face) return;
                const { name, role, face } = picked;
                const added = bot(id, {
                  name,
                  role,
                  face,
                  voice: "",
                  instructions: "",
                  enabled: true,
                });
                setTeam((all) => [...all, added]);
              }}
            />
          </>
        ) : current ? (
          <>
            <header className="border-border/40 flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2 sm:px-6">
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
              <h2 title={current.name} className="text-body-md min-w-0 flex-1 truncate font-medium">
                {current.name}
              </h2>
              <TopNav.ModeSwitcher
                ariaLabel="View"
                value={view}
                onChange={setView}
                options={VIEWS}
              />
            </header>

            {/* A named region that takes the focus, so the keyboard can scroll a long conversation. */}
            <section
              aria-label={VIEWS.find((one) => one.value === view)?.label}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region is reached by keyboard
              tabIndex={0}
              className="focus-visible:ring-ring min-h-0 flex-1 overflow-y-auto focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
            >
              <div className="mx-auto grid w-full max-w-3xl gap-8 px-4 py-6 sm:px-6">
                {view === "chat" ? (
                  <>
                    {current.messages.length === 0 ? (
                      <p className="text-body-md text-muted-foreground py-12 text-center">
                        {current.role}
                      </p>
                    ) : null}
                    {current.messages.map((message) =>
                      message.from === "person" ? (
                        <UserMessage key={message.id} text={message.text} />
                      ) : message.from === "receipt" ? (
                        <BotWorkReceipt
                          key={message.id}
                          className="ml-11"
                          botName={current.name}
                          face={current.face}
                          summary={message.text}
                          time={message.time}
                          items={message.items}
                          undone={message.undone}
                          onUndo={() =>
                            update(current.handle, (one) => ({
                              messages: one.messages.map((other) =>
                                other.id === message.id ? { ...message, undone: true } : other,
                              ),
                            }))
                          }
                        />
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
                      events={EVENTS}
                      onAddTriggered={({ instruction, trigger }) => {
                        const id = crypto.randomUUID();
                        const link = trigger.kind === "webhook";
                        const event = link
                          ? undefined
                          : EVENTS.find((one) => one.id === trigger.eventId);
                        const added: BotRoutine = {
                          id,
                          instruction,
                          schedule: event?.label ?? "When a link is called",
                          startsOn: trigger.kind,
                          webhookUrl: link ? `https://example.com/hooks/${id}` : undefined,
                        };
                        update(current.handle, (one) => ({ routines: [...one.routines, added] }));
                      }}
                      onAdd={({ instruction, schedule, timezone }) =>
                        update(current.handle, (one) => ({
                          routines: [
                            ...one.routines,
                            {
                              id: crypto.randomUUID(),
                              instruction,
                              schedule: inWords(schedule),
                              startsOn: "schedule",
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
                    <section aria-label="Memory" className="border-border border-t pt-6">
                      <h3 className="text-body-md font-medium">Memory</h3>
                      <BotMemoryList
                        memories={current.memories}
                        onEdit={(id, text) =>
                          update(current.handle, (one) => ({
                            memories: one.memories.map((memory) =>
                              memory.id === id ? { ...memory, text } : memory,
                            ),
                          }))
                        }
                        onForget={(id) =>
                          update(current.handle, (one) => ({
                            memories: one.memories.filter((memory) => memory.id !== id),
                          }))
                        }
                      />
                    </section>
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
            </section>

            {view === "chat" ? (
              <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pt-2 pb-4 sm:px-6">
                {current.enabled === false ? (
                  <p className="text-body-sm text-muted-foreground text-center">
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
          <p className="text-body-md text-muted-foreground m-auto p-6">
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
