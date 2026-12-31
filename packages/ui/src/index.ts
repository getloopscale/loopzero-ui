// loopzero-ui — barrel entry.
//
// Architecture:
//   - lib/         pure utilities (cn) — no React state
//   - themes/      theme registry + ThemeProvider + ThemeSwitcher
//   - components/
//       primitives/   atomic components: only depend on Radix, lucide, cn
//       composites/   compose primitives: depend on >=1 other component here
//   - types/       shared domain models (Message, AgentEvent, …)
//   - screens/     example screen compositions (stories only, not exported)

// Generic primitives: buttons, inputs, dialogs, menus, navigation and data display. They came
// from LoopScale's `@getloopscale/ui` 0.38.0, released under Apache-2.0 (see NOTICE), and live
// here so the framework depends on no package outside it. The names and props are the ones the
// kit had, so `import { Button } from "@getloopscale/ui"` becomes `from "loopzero-ui"` unchanged.
// `tests/contract/barrel-primitives.test.ts` keeps the names consumers import from regressing;
// removing one is a breaking change.
export { CodeBlock, type CodeBlockProps } from "./components/composites/code-block/index.js";
export {
  DataTable,
  type DataTableColumn,
  type DataTableProps,
  type DataTableSort,
  type DataTableVirtualizedOptions,
} from "./components/composites/data-table/index.js";
export { TaskHeader } from "./components/composites/task-header/index.js";
export { Alert, type AlertIntent, type AlertProps } from "./components/primitives/alert/index.js";
export { Badge, type BadgeProps, badgeVariants } from "./components/primitives/badge/index.js";
export { Button, type ButtonProps, buttonVariants } from "./components/primitives/button/index.js";
export { Card } from "./components/primitives/card/index.js";
export { Checkbox } from "./components/primitives/checkbox/index.js";
export { CopyButton, type CopyButtonProps } from "./components/primitives/copy-button/index.js";
export { Dialog } from "./components/primitives/dialog/index.js";
export { DropdownMenu } from "./components/primitives/dropdown-menu/index.js";
export { EmptyState } from "./components/primitives/empty-state/index.js";
export { FormField } from "./components/primitives/form-field/index.js";
export { Input, type InputProps } from "./components/primitives/input/index.js";
export { Label } from "./components/primitives/label/index.js";
export {
  NavRail,
  type NavRailItemProps,
  type NavRailOrientation,
  type NavRailProps,
} from "./components/primitives/nav-rail/index.js";
export {
  computePageRange,
  Pagination,
  type PaginationProps,
} from "./components/primitives/pagination/index.js";
export { Progress, type ProgressProps } from "./components/primitives/progress/index.js";
export { RadioGroup } from "./components/primitives/radio-group/index.js";
export {
  ResizableHandle,
  type ResizableHandleProps,
  ResizablePanel,
  ResizablePanelGroup,
  useDefaultLayout,
} from "./components/primitives/resizable/index.js";
export { Select } from "./components/primitives/select/index.js";
export { Sheet, sheetVariants } from "./components/primitives/sheet/index.js";
export { Sidebar } from "./components/primitives/sidebar/index.js";
export { Skeleton } from "./components/primitives/skeleton/index.js";
export { Switch } from "./components/primitives/switch/index.js";
export {
  Table,
  type TableCellProps,
  type TableHeaderCellProps,
  type TableProps,
} from "./components/primitives/table/index.js";
export { Textarea, type TextareaProps } from "./components/primitives/textarea/index.js";
export {
  Toast,
  Toaster,
  type ToastVariant,
  useToast,
} from "./components/primitives/toast/index.js";
export { Tooltip } from "./components/primitives/tooltip/index.js";
export { TopNav } from "./components/primitives/topnav/index.js";
export { cn } from "./lib/cn.js";
export * from "./lib/i18n/index.js";
// Primary entry point — composes ThemeProvider + Toaster (T2.1)
export { LoopZeroUIProvider, type LoopZeroUIProviderProps } from "./loopzero-ui-provider.js";
// Theme system
export {
  airbnbStyle,
  anthropicStyle,
  auditColorScale,
  auroraTerminal,
  builtinThemes,
  // Runtime contrast, for anything building a theme in a UI.
  CONTRAST_PAIRS,
  type ColorScale,
  type ContrastFinding,
  type ContrastLevel,
  catppuccin,
  classicPaper,
  contrastLevel,
  contrastRatio,
  cssColorToHex,
  cursorStyle,
  type DefineThemeInput,
  type Density,
  type DensityContextValue,
  type DeriveOptions,
  defineTheme,
  deriveColorScale,
  dracula,
  extraThemes,
  githubDark,
  grokStyle,
  gruvbox,
  hex,
  linearGlass,
  loopscale,
  type MotionScale,
  oneDark,
  openaiStyle,
  type RadiusScale,
  readStoredTheme,
  relativeLuminance,
  rgb,
  type ShadowScale,
  type SpaceScale,
  type StoredThemeApi,
  solarized,
  stripeStyle,
  supabaseStyle,
  type Theme,
  ThemeEditor,
  type ThemeEditorProps,
  type ThemeFonts,
  type ThemeMode,
  ThemeProvider,
  ThemeScript,
  ThemeSwitcher,
  tokyoNight,
  toOklch,
  useDensity,
  useStoredTheme,
  useTheme,
  vercelMono,
  WCAG_AA,
} from "./themes/index.js";
export type {
  AgentEvent as AgentEventModel,
  AgentEventStatus,
  AgentEventType,
} from "./types/agent.js";
// Shared domain types
export type {
  Attachment,
  CustomContentUIPart,
  DataUIPart,
  FileUIPart,
  MessageRole,
  ProviderMetadata,
  ReasoningFileUIPart,
  ReasoningUIPart,
  SourceDocumentUIPart,
  SourceUrlUIPart,
  SteeringMessageUIPart,
  StepStartUIPart,
  TextUIPart,
  ToolInvocationState,
  ToolUIPart,
  UIMessage,
  UIMessagePart,
} from "./types/chat.js";
export {
  isCustomContentUIPart,
  isDataUIPart,
  isFileUIPart,
  isReasoningFileUIPart,
  isReasoningUIPart,
  isSourceDocumentUIPart,
  isSourceUrlUIPart,
  isSteeringMessageUIPart,
  isStepStartUIPart,
  isTextUIPart,
  isToolUIPart,
} from "./types/chat.js";
export type {
  PermissionDecision,
  PermissionOperation,
  PermissionRequest,
} from "./types/permission.js";
export type { TaskStatus, TaskStep, TaskStepStatus } from "./types/task.js";

// ─────────────────────────────────────────────────────────────────────────────
// PRIMITIVES — atomic, do not depend on any other loopzero-ui component.
// ─────────────────────────────────────────────────────────────────────────────

// Foundations

export {
  type StabilityBundle,
  StabilityBundleViewer,
  type StabilityBundleViewerProps,
  type StabilitySeverity,
} from "./components/composites/stability-bundle-viewer/index.js";
export {
  AgentErrorCard,
  type AgentErrorKind,
} from "./components/primitives/agent-error-card/index.js";
export { AgentHandoff, type HandoffParty } from "./components/primitives/agent-handoff/index.js";
// Sprint 3 — multi-agent & advanced transparency
export {
  AgentProfile,
  type AgentProfileDescriptor,
} from "./components/primitives/agent-profile/index.js";
export { AgentStreaming } from "./components/primitives/agent-streaming/index.js";
export {
  type AuditActorKind,
  type AuditEntry,
  AuditLogEntry,
  type AuditSeverity,
} from "./components/primitives/audit-log-entry/index.js";
export { AutoCompactNotice } from "./components/primitives/auto-compact-notice/index.js";
export {
  BranchIndicator,
  type BranchIndicatorProps,
} from "./components/primitives/branch-indicator/index.js";
export {
  type Capability,
  CapabilityIndicator,
  type CapabilityState,
  capabilityPresets,
} from "./components/primitives/capability-indicator/index.js";
export {
  type Channel,
  ChannelCard,
  type ChannelPlatform,
  type ChannelStatus,
} from "./components/primitives/channel-card/index.js";
// Agent transparency & configuration primitives
export { ContextWindowBar } from "./components/primitives/context-window-bar/index.js";
export { CostMeter } from "./components/primitives/cost-meter/index.js";
export {
  type CronJob,
  CronJobCard,
  type CronJobStatus,
} from "./components/primitives/cron-job-card/index.js";
export {
  ExportChatDialog,
  type ExportChatDialogProps,
  type ExportFormat,
} from "./components/primitives/export-chat-dialog/index.js";
export {
  type GatewayStatus,
  GatewayStatusIndicator,
  type GatewayStatusIndicatorProps,
} from "./components/primitives/gateway-status-indicator/index.js";
export {
  HOOK_EVENTS,
  HookConfig,
  type HookEntry,
  type HookEvent,
} from "./components/primitives/hook-config/index.js";
export {
  type HookEventEntry,
  HookEventLog,
  type HookEventResult,
} from "./components/primitives/hook-event-log/index.js";
export {
  type CustomLane,
  type Lane,
  LaneBoard,
  type LaneCard,
  type LaneState,
  type LaneTone,
  type StateLane,
} from "./components/primitives/lane-board/index.js";
export {
  type MCPServer,
  MCPServerCard,
  type MCPServerStatus,
} from "./components/primitives/mcp-server-card/index.js";
export {
  MemoryEditor,
  type MemoryLayer,
  type MemoryScope,
} from "./components/primitives/memory-editor/index.js";
export {
  type ModelCapabilityFlag,
  ModelCard,
  type ModelInfo,
  modelCapabilityPresets,
} from "./components/primitives/model-card/index.js";
export {
  type PermissionDecisionKind,
  PermissionMatrix,
  type PermissionRule,
} from "./components/primitives/permission-matrix/index.js";
export { RuleCard } from "./components/primitives/rule-card/index.js";
export {
  type RunStatus,
  RunStatusPill,
  type RunStatusPillProps,
} from "./components/primitives/run-status-pill/index.js";
export {
  type SessionStatus,
  type SessionSummary,
  SessionTimeline,
} from "./components/primitives/session-timeline/index.js";
export {
  type Skill,
  SkillCard,
  type SkillSource,
  type SkillState,
} from "./components/primitives/skill-card/index.js";
export {
  SubAgentDispatch,
  type SubAgentRun,
  type SubAgentState,
} from "./components/primitives/sub-agent-dispatch/index.js";
export { SystemPromptEditor } from "./components/primitives/system-prompt-editor/index.js";
export {
  type PlanNode,
  type PlanNodeStatus,
  TaskNode,
  TaskPlan,
} from "./components/primitives/task-plan/index.js";
// loopzero-ui-parity Phase 1 — 7 new components
export {
  type ThinkingLevel,
  type ThinkingLevelOrInherited,
  ThinkingLevelSelector,
  type ThinkingLevelSelectorProps,
} from "./components/primitives/thinking-level-selector/index.js";
export {
  splitUsagePoints,
  TokenUsageChart,
  type TokenUsagePoint,
  toUsageMetrics,
  type UsageMetrics,
  type UsageSeries,
} from "./components/primitives/token-usage-chart/index.js";
export {
  ToolCallCard,
  type ToolCallStatus,
} from "./components/primitives/tool-call-card/index.js";
export {
  type ToolEnablement,
  type ToolEntry,
  ToolsList,
} from "./components/primitives/tools-list/index.js";
export { ALL_MODES, MODE_LABEL, type Mode } from "./types/mode.js";
export type { Rule, RuleScope, RuleState } from "./types/rule.js";

// Layout shells (atomic — internal subparts only)

// Chat atoms
export {
  ChatMessage,
  ChatMessageAction,
  type ChatMessageActionProps,
  ChatMessageActions,
  type ChatMessageActionsProps,
  ChatMessageBranch,
  ChatMessageBranchContent,
  type ChatMessageBranchContentProps,
  ChatMessageBranchNext,
  type ChatMessageBranchNextProps,
  ChatMessageBranchPage,
  type ChatMessageBranchPageProps,
  ChatMessageBranchPrevious,
  type ChatMessageBranchPreviousProps,
  type ChatMessageBranchProps,
  ChatMessageBranchSelector,
  type ChatMessageBranchSelectorProps,
  ChatMessageContent,
  type ChatMessageContentProps,
  type ChatMessageContentVariant,
  type ChatMessageProps,
  ChatMessageResponse,
  type ChatMessageResponseProps,
  ChatMessageRoot,
  type ChatMessageRootProps,
  ChatMessageToolbar,
  type ChatMessageToolbarProps,
  DataPart,
  type DataPartProps,
  type DataRenderer,
  type DataRendererMap,
  FilePart,
  type FilePartProps,
  type PartRendererMap,
  ReasoningPart,
  type ReasoningPartProps,
  type RenderPartOptions,
  renderPart,
  SourceDocumentPart,
  type SourceDocumentPartProps,
  SourceUrlPart,
  type SourceUrlPartProps,
  TextPart,
  type TextPartProps,
  ToolCallPart,
  type ToolCallPartProps,
} from "./components/composites/chat-message/index.js";
// Agent atoms
export { AgentEvent } from "./components/primitives/agent-event/index.js";
export { AgentStartingState } from "./components/primitives/agent-starting-state/index.js";
export { AttachmentChip } from "./components/primitives/attachment-chip/index.js";
export { ChatThread, type ChatThreadProps } from "./components/primitives/chat-thread/index.js";
export { FolderSelector } from "./components/primitives/folder-selector/index.js";
export {
  type IntentOption,
  IntentSelector,
} from "./components/primitives/intent-selector/index.js";
export {
  type MentionItem,
  MentionMenu,
  type MentionTrigger,
} from "./components/primitives/mention-menu/index.js";
export { MetaLine, type MetaLineProps } from "./components/primitives/meta-line/index.js";
export {
  type ModelOption,
  ModelSelector,
  type ModelSelectorVariant,
} from "./components/primitives/model-selector/index.js";
export {
  NativeSelect,
  type NativeSelectProps,
} from "./components/primitives/native-select/index.js";
export {
  type ProjectStatus,
  ProjectSwitcher,
} from "./components/primitives/project-switcher/index.js";
export {
  type QuickAction,
  QuickActionChips,
  type QuickActionChipsVariant,
} from "./components/primitives/quick-action-chips/index.js";
export { RunStats } from "./components/primitives/run-stats/index.js";
export {
  SessionListItem,
  type SessionMode,
  type SessionRunStatus,
} from "./components/primitives/session-list-item/index.js";
export { ToolCall } from "./components/primitives/tool-call/index.js";
export { ToolResult } from "./components/primitives/tool-result/index.js";

// PaaS-shape primitives + composites (RFC dashboard-paas-primitives, 0.7.0-next.0)
// Sibling components for cloud-dashboard surfaces — distinct from the
// agent-first siblings (CostMeter, Badge, ProjectSwitcher) so both
// shapes can coexist without API widening. UsageMeter + AccountMenu are
// composites (depend on sibling primitives — Progress / Avatar+PlanBadge);
// Progress + PlanBadge are standalone primitives.

export {
  UsageMeter,
  type UsageMeterProps,
  type UsageMetric,
} from "./components/composites/usage-meter/index.js";

// Cross-cutting PaaS primitives (RFC dashboard-paas-primitives-2, 0.8.0-next.0)
// Brief #2 — 8 components closing the cross-cutting gaps surfaced by the
// LoopScaleCloud dashboard migration. 6 primitives + 2 composites (ConfirmDialog
// depends on Dialog/Input/Button; CodeBlock depends on CopyButton).

export {
  AgentToolRenderer,
  type AgentToolRendererProps,
  type ClassifyTool,
  defaultClassifyTool,
  defaultToolRegistry,
  resolveToolRenderer,
  type ToolRenderer,
  type ToolRendererKind,
  type ToolRendererRegistry,
} from "./components/composites/agent-tool-renderer/index.js";
export {
  adaptApplyPatchResult,
  adaptGitDiffResult,
  adaptListDirResult,
  adaptReadFileResult,
  adaptShellResult,
  type CodeBlockAdapterProps,
  type CreatedFilesAdapterProps,
  type DataTableAdapterProps,
  type ParsedDiff,
  parseResult,
  parseUnifiedDiff,
} from "./lib/sdk-tools-adapters/index.js";

// StatusIndicator composite — operational state, consumes status-* tokens (ADR-0007).
// Plan: loopzero-ui-community-best-practices-alignment T4.1.

// MetricCard composite — dashboard metric tile with trend semantics + invertTrend (EC-17).
// Plan: loopzero-ui-community-best-practices-alignment T4.2.

// Brief #3 deferred primitives (0.9.0-next.0)

// Brief #5 — 3 dashboard primitives + 2 pre-reqs (0.11.0-next.0)
// Closes 3 LoopScaleCloud Deep Review findings (§ 2.12 P2, § 2.2 + § 2.4 P1
// Top-5 fix #2, CC-3 boilerplate dedup). DropdownMenu + ActionBar
// added as explicit pre-reqs (Brief #5 assumed they existed).

export {
  type ApprovalMode,
  ApprovalModeSelector,
  type ApprovalModeSelectorProps,
} from "./components/primitives/approval-mode-selector/index.js";
export { ArtifactPreview } from "./components/primitives/artifact-preview/index.js";
export { BrowserControls } from "./components/primitives/browser-controls/index.js";
export {
  BuildLogStream,
  type LogLevel,
  type LogLine,
} from "./components/primitives/build-log-stream/index.js";
export {
  CodeReviewPanel,
  type CodeReviewPanelProps,
  type ReviewFile,
} from "./components/primitives/code-review-panel/index.js";
export { ContextCard } from "./components/primitives/context-card/index.js";
export {
  type CreatedFile,
  CreatedFilesCard,
} from "./components/primitives/created-files-card/index.js";
// Code workspace atoms
export {
  type DiffHunk,
  type DiffLine,
  type DiffLineKind,
  DiffViewer,
  parseUnifiedDiffToHunks,
} from "./components/primitives/diff-viewer/index.js";
export {
  FolderContextCard,
  type FolderEntry,
} from "./components/primitives/folder-context-card/index.js";
export {
  type ModelEffortOption,
  ModelEffortPicker,
  type ModelEffortPickerProps,
} from "./components/primitives/model-effort-picker/index.js";
// Files & folder context atoms
export { ProgressChecklist } from "./components/primitives/progress-checklist/index.js";
export {
  type RecentFolder,
  RecentFoldersList,
} from "./components/primitives/recent-folders-list/index.js";
export {
  type RunningTaskItem,
  type RunningTaskStatus,
  RunningTasksPanel,
  type TaskSource,
} from "./components/primitives/running-tasks-panel/index.js";
export { type RailStep, StepsRail } from "./components/primitives/steps-rail/index.js";
export {
  type TerminalLine,
  TerminalPanel,
} from "./components/primitives/terminal-panel/index.js";
export { WorkLog, type WorkLogProps } from "./components/primitives/work-log/index.js";

// Auth atoms

// ─────────────────────────────────────────────────────────────────────────────
// COMPOSITES — depend on one or more primitives above.
// ─────────────────────────────────────────────────────────────────────────────

export { AgentComposer } from "./components/composites/agent-composer/index.js";
export {
  type AgentDraft,
  AgentEditor,
} from "./components/composites/agent-editor/index.js";
export {
  AgentStream,
  type AgentStreamItem,
  mapAgentEventStatus,
  type ToAgentStreamItemsInput,
  type ToAgentStreamItemsOptions,
  type ToolCallOverride,
  toAgentStreamItems,
} from "./components/composites/agent-stream/index.js";
// Agent composites
export { AgentTimeline } from "./components/composites/agent-timeline/index.js";
export {
  ApprovalCard,
  type ApprovalSeverity,
} from "./components/composites/approval-card/index.js";
// Chat composites
export {
  ChatComposer,
  type ChatComposerVariant,
  type ComposerMode,
  composerMaxHeight,
} from "./components/composites/chat-composer/index.js";
// Prompt composites — ask-the-user cards (one question at a time)
export {
  ChoicePrompt,
  type ChoicePromptProps,
  type ChoicePromptResult,
  type PromptOption,
} from "./components/composites/choice-prompt/index.js";
export {
  ConfirmPrompt,
  type ConfirmPromptProps,
} from "./components/composites/confirm-prompt/index.js";
export { CronJobsList } from "./components/composites/cron-jobs-list/index.js";
export {
  type FlowBranch,
  FlowCanvas,
  type FlowCanvasProps,
  type FlowNode,
  type FlowNodeState,
  type FlowPlace,
  type FlowStepKind,
} from "./components/composites/flow-canvas/index.js";
// Markdown composite
export {
  Markdown,
  type MarkdownProps,
  preloadMarkdown,
} from "./components/composites/markdown/index.js";
export { MCPServerList } from "./components/composites/mcp-server-list/index.js";
export {
  MESSAGE_REACTIONS,
  MessageMarks,
  type MessageMarksProps,
} from "./components/composites/message-marks/index.js";
export {
  MultiSelectPrompt,
  type MultiSelectPromptProps,
  type MultiSelectPromptResult,
} from "./components/composites/multi-select-prompt/index.js";
// Permission & approval composites
export { PermissionModal } from "./components/composites/permission-modal/index.js";
// Code workspace composites
export { PreviewPanel } from "./components/composites/preview-panel/index.js";
export { RuleEditor } from "./components/composites/rule-editor/index.js";
export { SkillEditor } from "./components/composites/skill-editor/index.js";
// Configuration & registry composites (skill, rule, MCP server, cron job, agent editors and lists)
// Previously mis-grouped under PRIMITIVES. Mechanically these are composites
// because they import primitives via the barrel (T2.4, MF-1 of edge review).
export { SkillsList } from "./components/composites/skills-list/index.js";
export {
  TextPrompt,
  type TextPromptProps,
  type TextPromptResult,
} from "./components/composites/text-prompt/index.js";
// Hooks — SDK ↔ UI streaming bridge (M5). `useAgentStream` consumes an SDK
// `Run.stream()` / `subscribe()` async stream and drives `<AgentStream>`.
export {
  type AgentStreamState,
  type AgentStreamStatus,
  agentStreamReducer,
  initialAgentStreamState,
  type SdkStreamMessage,
  useAgentStream,
} from "./hooks/use-agent-stream/index.js";
export {
  type StickToBottom,
  type UseStickToBottomOptions,
  useStickToBottom,
} from "./hooks/use-stick-to-bottom/index.js";

// PaaS composites

// Globals

export {
  AutopilotSwitch,
  type AutopilotSwitchProps,
} from "./components/composites/autopilot-switch/index.js";
export {
  BotComputerPanel,
  type BotComputerPanelLabels,
  type BotComputerPanelProps,
  type BotComputerState,
} from "./components/composites/bot-computer-panel/index.js";
export {
  BotGallery,
  type BotGalleryLabels,
  type BotGalleryProps,
  type GalleryBot,
} from "./components/composites/bot-gallery/index.js";
export {
  type BotMemory,
  BotMemoryList,
  type BotMemoryListLabels,
  type BotMemoryListProps,
} from "./components/composites/bot-memory-list/index.js";
export {
  BotMessage,
  type BotMessageLabels,
  type BotMessageOrigin,
  type BotMessageProps,
  type BotMessageVariant,
} from "./components/composites/bot-message/index.js";
export {
  type BotProfile,
  BotProfileForm,
  type BotProfileFormLabels,
  type BotProfileFormProps,
} from "./components/composites/bot-profile-form/index.js";
export {
  BotRoster,
  BotRosterItem,
  type BotRosterItemLabels,
  type BotRosterItemProps,
  type BotRosterLabels,
  type BotRosterLayout,
  type BotRosterProps,
  type BotSummary,
} from "./components/composites/bot-roster/index.js";
export {
  type BotRoutineEvent,
  BotRoutineForm,
  type BotRoutineFormLabels,
  type BotRoutineFormProps,
  type BotRoutineSchedule,
  type BotRoutineTrigger,
  type NewBotRoutine,
  type NewTriggeredBotRoutine,
} from "./components/composites/bot-routine-form/index.js";
export {
  type BotRoutine,
  BotRoutineList,
  type BotRoutineListLabels,
  type BotRoutineListProps,
  type BotRoutineRunState,
  type BotRoutineStart,
} from "./components/composites/bot-routine-list/index.js";
export {
  BotStatus,
  type BotStatusLabels,
  type BotStatusProps,
  type BotStatusVariant,
} from "./components/composites/bot-status/index.js";
export {
  type BotWorkItem,
  BotWorkReceipt,
  type BotWorkReceiptLabels,
  type BotWorkReceiptProps,
} from "./components/composites/bot-work-receipt/index.js";
export {
  DeleteBotButton,
  type DeleteBotButtonLabels,
  type DeleteBotButtonProps,
} from "./components/composites/delete-bot-button/index.js";
export {
  type BotTemplate,
  NewBotDialog,
  type NewBotDialogLabels,
  type NewBotDialogProps,
  type NewBotRequest,
} from "./components/composites/new-bot-dialog/index.js";
export {
  TeamRulesDialog,
  type TeamRulesDialogLabels,
  type TeamRulesDialogProps,
} from "./components/composites/team-rules-dialog/index.js";
// Bot team: the face, the roster, the conversation and the settings of a team of bots.
export {
  BOT_DEPARTMENTS,
  BOT_FACE_ACTIVITIES,
  BOT_FACE_COLORS,
  BOT_FACE_EYES,
  BOT_FACE_FINISHES,
  BOT_FACE_HAIRS,
  BOT_FACE_HEADWEAR,
  BOT_FACE_ITEMS,
  BOT_FACE_SHAPES,
  BOT_FACE_STYLES,
  type BotDepartment,
  BotFace,
  type BotFaceActivity,
  type BotFaceColor,
  type BotFaceEyes,
  type BotFaceFinish,
  type BotFaceHair,
  type BotFaceHeadwear,
  type BotFaceItem,
  type BotFaceLook,
  type BotFaceMood,
  type BotFaceProps,
  type BotFaceShape,
  type BotFaceStyle,
  type BotFaceSvgOptions,
  botFaceFor,
  botFaceForDepartment,
  botFaceSvg,
} from "./components/primitives/bot-face/index.js";
export {
  BotFacePicker,
  type BotFacePickerLabels,
  type BotFacePickerProps,
} from "./components/primitives/bot-face-picker/index.js";
