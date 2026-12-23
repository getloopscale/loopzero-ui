/**
 * `<ChatMessage>` — composite-layer barrel.
 *
 * Public surface includes:
 *   - Convenience: `ChatMessage` (auto-dispatches parts)
 *   - Composable shell: `ChatMessageRoot`, `ChatMessageContent`,
 *     `ChatMessageResponse`, `ChatMessageActions`, `ChatMessageAction`,
 *     `ChatMessageToolbar`, branch components
 *   - Part renderers: `TextPart`, `ReasoningPart`, `ToolCallPart`,
 *     `FilePart`, `SourceUrlPart`, `SourceDocumentPart`, `DataPart`
 *   - Imperative helpers: `renderPart`, types for renderer maps
 */

export {
  ToolCallPart,
  type ToolCallPartProps,
} from "../agent-tool-renderer/tool-call-part.client.js";
export {
  ChatMessage,
  ChatMessageContent,
  type ChatMessageContentProps,
  type ChatMessageContentVariant,
  type ChatMessageProps,
  ChatMessageRoot,
  type ChatMessageRootProps,
  type PartRendererMap,
  type RenderPartOptions,
  renderPart,
} from "./chat-message.js";
export {
  ChatMessageAction,
  type ChatMessageActionProps,
  ChatMessageActions,
  type ChatMessageActionsProps,
} from "./chat-message-actions.js";
export {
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
} from "./chat-message-branch.js";
export {
  ChatMessageResponse,
  type ChatMessageResponseProps,
} from "./chat-message-response.js";
export {
  ChatMessageToolbar,
  type ChatMessageToolbarProps,
} from "./chat-message-toolbar.js";
export {
  DataPart,
  type DataPartProps,
  type DataRenderer,
  type DataRendererMap,
} from "./parts/data-part.js";
export { FilePart, type FilePartProps } from "./parts/file-part.js";
export { ReasoningPart, type ReasoningPartProps } from "./parts/reasoning-part.js";
export {
  SourceDocumentPart,
  type SourceDocumentPartProps,
  SourceUrlPart,
  type SourceUrlPartProps,
} from "./parts/source-part.js";
export { TextPart, type TextPartProps } from "./parts/text-part.js";
