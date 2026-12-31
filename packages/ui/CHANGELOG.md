# Changelog

## 0.24.1

### Patch Changes

- `FlowCanvas` opens in the middle of a flow that is wider than its place, and keeps the line in place when a step with ways is added. On a phone it opened at the left edge, with the steps cut.

## 0.24.0

### Minor Changes

- `FlowCanvas` shows a flow as steps joined by lines, with the ways it can take side by side. A step opens on a click, says how it went in a run, and a button on each line puts a new step there. The app owns the flow and hears what to change.

## 0.23.0

### Minor Changes

- ca7622e: `NavRail` shows the places of an app as a narrow column, with the name of each one under its icon and a count of what waits there. With `orientation="responsive"` it is a bar along the bottom on a phone. A bot in `BotRoster` takes a `jobTitle`, shown beside its name in a list.
- `MessageMarks` puts a reaction and a pin on a message, in the `actions` of a `ChatMessage` or `BotMessage`. A mark that is set always shows. The buttons appear when the pointer or the keyboard is on the message, and always on a touch screen.

## 0.22.0

### Minor Changes

- 52a6c63: `extraThemes` gains `grokStyle`: black and white with a sunset orange, buttons and fields that end in half circles, and a shadow only under what floats. It is inspired by grok.com and not affiliated with xAI. Its fonts, Geist and Geist Mono, come with `loopzero-ui/theme-fonts.css`.

### Patch Changes

- 52a6c63: The `theme-provider` item of the shadcn registry brings the themes of `extraThemes`, which only the npm package had.

## 0.21.0

### Minor Changes

- 68a648a: Bots act out what they are doing.
  
  - `BotFace`, `BotStatus` and the bots of `BotRoster` take an `activity`, one of 15 in `BOT_FACE_ACTIVITIES`: `search`, `read`, `document`, `tasks`, `records`, `calendar`, `email`, `message`, `call`, `code`, `connect`, `routine`, `progress`, `approval` and `done`. The face plays it in front of itself from 36 pixels up, and `BotStatus` says it in English, Portuguese and Swedish.
  - A look takes `style: "minimal"`: a shape with two eyes, which becomes three dots while it thinks and an exclamation mark when it failed. `BotFacePicker` offers it, and `character` stays the default.
  - `followPointer` turns the whole head, where it used to move only the eyes. `followPointer="hover"` follows while the pointer is over the face, and `BotStatus`, `BotRoster` and `BotGallery` use it.
  - The face in the `line` variant of `BotStatus` is 40 pixels wide, up from 32, and `mood` is optional there.

### Patch Changes

- 68a648a: The `i18n` item of the shadcn registry brings the Portuguese words, as the npm package already did.

## 0.20.1

### Patch Changes

- 72dad67: `CostMeter` and `SessionTimeline` show a cost under a cent with two significant digits, such as `$0.0032`, instead of `$0.00`.

## 0.20.0

### Minor Changes

- Every theme other than LoopScale has its own fonts, corners and shadows. The fonts are open and come in the package: import `loopzero-ui/theme-fonts.css` to use them, and a browser downloads only the ones of the theme on the page. Without that file the themes keep the fonts of LoopScale or of the system. Classic Paper no longer loads a font from Google.

## 0.19.0

### Minor Changes

- 65b1e19: Add eight themes in a new `extraThemes` list: Catppuccin, Solarized, Gruvbox, Tokyo Night, and four inspired by Supabase, Stripe, Cursor and Airbnb. `builtinThemes` keeps its ten themes, so apps that pass it stay the same size.
- The main button and the selected item take the color of the theme, through the new tokens `action` and `action-foreground`. In LoopScale and Vercel Mono they stay in the color of the text. In the other built-in themes, and in a palette made by `deriveColorScale`, they take the primary color. A theme of your own keeps its buttons until you set `action: "var(--primary)"`.

### Patch Changes

- Secondary text in Aurora Terminal (light), Dracula (dark), One Dark and OpenAI-style (light) reaches a contrast of 4.5:1.
- 88b2aef: Reword twelve component descriptions in the shadcn registry and the comments that editors show on the props of eighteen components.

## 0.18.2

### Patch Changes

- 34ee5ab: The package's homepage is now https://ui.getloopscale.com, where every component can be tried and copied. The README links to it.

## 0.18.1

### Patch Changes

- ffaea3e: `BotFace` and `botFaceSvg` draw a saved look that has an unknown or missing shape, color or accessory, with the default in its place. Before, they threw, and one such bot took down the page that listed it.

## 0.18.0

### Minor Changes

- 65b1783: `SkillEditor` takes `fields`, the optional fields to show: `source`, `allowedTools`, `triggers`, `modes` and `state`. Without it all of them show, as before. An app that uses none passes `[]` and asks only for a name, a description and instructions.

### Patch Changes

- d1d6c59: `ChatThread` with `virtualized` follows an answer that starts right after the click on "Jump to latest". Before, the thread could stop above the end and stay there (#55).

## 0.17.1

### Patch Changes

- f298f5e: Fields have a softer border. `Input`, `Textarea`, `Select`, `NativeSelect` and the fields inside `HookConfig`, `PermissionMatrix`, `ThinkingLevelSelector`, `SkillsList`, `AgentEditor`, `RuleEditor` and `SkillEditor` draw it at 1.9:1 against a dark card and 1.7:1 against a light one. It was 4.3:1 and 3.5:1. The focus ring and the red border of an invalid field are the same as before, and so are `Checkbox`, `RadioGroup` and `Switch`. The new border is below the 3:1 that WCAG 1.4.11 asks for. To bring the stronger one back on a field, pass `className="border-muted-foreground/75"`.

## 0.17.0

### Minor Changes

- d8f8b6f: The components share one set of spacing, corner, border, type and icon rules, taken from the LoopScale brand.
  
  - **Borders:** every neutral outline and divider has the same color. The kit used six strengths of it, and the weakest almost vanished in the light theme.
  - **Corners:** buttons and fields have 7px corners (`--radius-md`), and panels keep 10px. `ToolCall`, `RuleCard` and `Alert` now have the corners of a panel.
  - **Spacing:** a panel has 16px of padding. The medium `Card`, the four prompts and the assistant bubble had 20px, and `RuleCard` had 12px. The forms of `HookConfig` and `PermissionMatrix` start where their title starts, and the small buttons of a card share one height.
  - **Type:** `text-title-md` goes from 20px to 16px and `text-label` from 14px to 13px. The title of a medium `Card` uses `text-title-md`. State pills, `Badge` included, are 12px and keep the case of their text, so `<Badge>active</Badge>` reads "active" and no longer "ACTIVE". Buttons, counts and times left the code font.
  - **Icons:** one drawing per meaning. An error is a circled X, a warning a triangle, reload a clockwise arrow and a model a brain. `MemoryEditor` shows a notebook, and a cancelled run a "no" sign.
  
  An app that sets its own size or padding through `className` keeps it.

## 0.16.1

### Patch Changes

- 1a9e7bf: Rows that wrap on a narrow card wrap again in an app that compiles its own Tailwind. The app's `flex-1` came after the kit's `basis-*` and cancelled it, so the text of `BotComputerPanel`, `Alert`, `TaskHeader`, `ModelCard`, `BotWorkReceipt` and eight more was squeezed beside the buttons instead of moving to its own line.

## 0.16.0

### Minor Changes

- 7a69785: `BotComputerPanel` takes `actions` for the product's own buttons and `size="fill"`, which gives the screen the height its parent has left. `BotProfileForm` takes `maxLengths`, and its voice field has more than one line. `NewBotDialog` takes `minDescriptionLength`.
- 535c1a3: `I18nProvider` brings the words of every component in Brazilian Portuguese. `locale="pt-BR"` finds them, and the catalogue is exported as `pt`.

## 0.15.0

### Minor Changes

- 1901ad0: `NativeSelect` draws the browser's own `<select>` like `Input`, in the same three sizes. It takes `<option>` children, posts with a form and opens the phone's picker. `className` goes on the wrapper that holds the arrow, so a width goes there; every other prop and the ref go on the `<select>`. `Select` stays for options that need more than text.

## 0.14.0

### Minor Changes

- 08b5cb9: Quieter cards and messages. The brand color now marks the selected item, what is running, links and focus. Icons, tags, file cards, diff headers and the badge of a prompt are neutral, and the buttons that add a hook, a rule, a job or a server look like the primary `Button`. `ChatMessage` with `variant="contained"`, system messages and `SubAgentDispatch` no longer have a thick colored left edge, and a system message has a neutral background. `Alert` and `Toast` of kind `info` use the info color.
  
  Space separates pieces of metadata, and the new `MetaLine` does that for the facts you pass in `items`. Catalogues that copied the middle dot from `mcpServerList.*`, `modelCard.cutoff`, `costMeter.overBudget` or `tokenUsageChart.total` can drop it too.
  
  `CostMeter` writes the cents of amounts under $100 in full. Lists explain what they are for when empty and leave out the count of 0, as do `MentionMenu` and `TokenUsageChart`. `MCPServerCard` shows the message of a disconnected server as an error and no longer offers to disconnect it. `CronJobCard` shows the prompt in the interface font and the result of a failed run as an error.
  
  Radio buttons, date and time pickers and scrollbars drawn by the browser follow the dark theme. `Whiteboard` keeps its lines visible on a background of its own, and the progress bar of `SlideDeck` follows the theme. Lists in a `Slide` keep their bullets and numbers in an app with a CSS reset, and `TaskHeader` moves the status under a long title on a narrow screen.

## 0.13.2

### Patch Changes

- 3403ef9: `Progress`, `CostMeter`, `ContextWindowBar` and `ProgressChecklist` show the right share in an app that does not have the package's classes in its CSS. Since 0.13.0 the bar was drawn full there, whatever its value.

## 0.13.1

### Patch Changes

- f0ba686: `TopNav.ModeSwitcher` animates only its colors when the mode changes. It used to animate every property that changed, its shadow included.
- f0ba686: A `ChatThread` with a fixed height no longer makes the page around it scroll. With `virtualized` and a long conversation, the page used to grow to the height of every message.

## 0.13.0

### Minor Changes

- 8d932e7: The default look follows the LoopScale brand in details that had drifted. No export or prop changed.
  
  - The sparkle icon no longer stands for AI. A model shows a chip, an agent shows a bot, a system prompt shows a scroll, and the "smart" and agent badges are text only.
  - Uppercase labels are set in the mono font in `Badge`, `Table`, `Sidebar`, `DropdownMenu`, `TerminalPanel`, `RunningTasksPanel`, `RecentFoldersList`, `ModelEffortPicker`, `ChoicePrompt`, `MultiSelectPrompt` and the tool calls of `AgentToolRenderer`. A badge gets a little wider.
  - Bold text stops at weight 600.
  - `Badge.Dot` with `pulse` fades instead of spreading a halo. The `animate-pulse-glow` utility is still there.
  - `Progress`, `CostMeter`, `ContextWindowBar` and `ProgressChecklist` move the fill of the bar with a transform instead of animating its width. A test that reads `style.width` on the fill has to read the progressbar's `aria-valuenow`.
  - "Copied!" is now "Copied", and a cost over its budget reads "120% of budget · over".

## 0.12.2

### Patch Changes

- 75f5843: `Dialog`, `Sheet` and `ExportChatDialog` opened by state, with no `Trigger`, give the focus back to what opened them.

## 0.12.1

### Patch Changes

- cebe857: `npx shadcn add` works again for every registry item that uses `env`, such as `chat-message` and `agent-stream`. In 0.12.0 it stopped on a dependency named `node:fs`. `slide`, `theme-provider`, `loopzero-ui-provider` and the Shiki plugin no longer install the whole `loopzero-ui` package, and the Markdown and slide items no longer install the deprecated `hast` and `mdast` packages.

## 0.12.0

### Minor Changes

- f743bed: `loopzero-ui/theme` is a new entry with the LoopScale theme, `ThemeProvider`, `ThemeScript`, `useTheme` and `defineTheme`, and nothing else. An app that mounts its own toasts imports the brand from there.
  
  An app that renders a component without `I18nProvider` no longer downloads the Swedish words, about 11 kB compressed. `ThemeProvider` from `loopzero-ui/provider` weighs 5 kB compressed instead of 50, because a bundler can now drop the toasts next to it.
  
  `lucide-react` is accepted from 1.16, so an installer that waits a week before it takes a new release can resolve the package.

## 0.11.1

### Patch Changes

- 334df2a: `Markdown` shows a text that grows without `isStreaming` as one document again. In 0.11.0 each addition became a paragraph of its own.
  
  `lucide-react` 1.95 is accepted too, so an installer that waits a day before it takes a new release can resolve the package.

## 0.11.0

### Minor Changes

- 441ce35: Every component was checked on a phone and a desktop screen, in both color modes, with the keyboard and with axe, and what failed is fixed. No export or prop was removed or renamed.
  
  **Languages.** Change `locale` on `I18nProvider` and the built-in words of every component change with it, including plurals, numbers and the names a screen reader speaks. English and Swedish ship with the package. Without a provider the words stay in English (#51).
  
  **Chat.** `ChatThread` takes `stickToBottom`: it follows the answer, stops when the person scrolls up and offers a way back to the latest message. `virtualized` mounts only the messages near the screen and still announces the new ones (#50). `Markdown` keeps finished blocks while text streams in, so a long answer no longer costs more with every token, and a complete document is formatted on the first render once `preloadMarkdown()` has run (#49). Long links and words break, and a wide table scrolls inside the answer.
  
  **Types and Server Components.** The declarations resolve in a project that checks its libraries, with React 19 and TypeScript 5.9 or 7 (#45, #46, #47, #48). The package root can be imported from a React Server Component; before, it failed with "react does not provide an export named 'useEffect'".
  
  **New optional props**
  - `loading`, `error` and `onRetry` on `BotMemoryList` and `BotRoutineList`, `error` and `onRetry` on `DataTable`
  - `pagination.pageCount` on `DataTable`, for data that arrives one page at a time
  - `follow` on `BuildLogStream`, `closeLabel` on `Sheet.Content`, `altText` on a toast's `action`
  - `Table.Container`, which scrolls a wide table and lets the keyboard reach it
  
  **What looks or behaves differently**
  - A callback that saves, deletes or sends may return a promise. While it runs the control is busy, and if it rejects the message is shown and the typed text stays.
  - Removing a routine asks first.
  - The menus of approval mode, intent, model and theme are radio menus: a test that looks for `menuitem` has to look for `menuitemradio`.
  - `MentionMenu` is a list box the text field points at, so a screen reader says the highlighted item. A test that looks for `menuitem` in it has to look for `option`. Tab picks the item too.
  - The approval mode button is named "Approval mode: " and the mode. The switch on `RuleCard` says "Enabled" or "Disabled". The name on `ModelCard` is the button, not the whole card.
  - A row, tool or permission without a handler is text and not a dead button.
  - Field borders are darker, so they reach 3:1 against the page.
  - `DataTable` sorts dates and columns with `render`, and cuts controlled data into pages by itself.
  - `CreatedFilesCard` drops a link with an unsafe URL.
  
  `katex` 0.17 to 0.19, `mermaid` 12 and 13, `shiki` 2 to 4 and `vite` 8 are accepted as peers.

## 0.10.0

### Minor Changes

- 95fae6c: Three components join the team of bots. `BotGallery` shows ready-made bots with search, categories and an Add button. `BotWorkReceipt` lists what a bot did and can undo it. `BotMemoryList` shows what a bot remembers, and a person can correct a memory or make the bot forget it.

  The components that were there take new optional props:

  - `BotRoster`: `layout="grid"` for a page of its own and `layout="compact"` for a narrow rail of faces
  - `BotStatus`: `variant="badge"` and `variant="card"`
  - `BotMessage`: `variant="bubble"`
  - `BotComputerPanel`: `size="thumbnail"` with `onOpen`
  - `BotRoutineForm`: `onAddTriggered` and `events`, for a routine started by a call to a link or by an event
  - `BotRoutineList`: `startsOn` and `webhookUrl` on each routine

  Security: `safeHref` blocks `javascript:` links with a tab, a line break or a control character inside. A browser drops those characters and runs the script.

## 0.9.0

### Minor Changes

- 82724e5: `botFaceForDepartment` dresses a bot in the uniform of its department, so a team can be told apart at a glance while each bot keeps its own shape and color. It takes a handle, and always gives that handle the same face, or a face that was already picked. The departments are engineering, marketing, sales, design, finance, support, operations, research, people and legal.

  `BotFaceLook` takes a new optional field, `headwear`, with ten pieces that fit every shape, and `item` takes `megaphone`, `chat` and `scales`. A cap, fedora, beret, hard hat or wig hides the hair. Faces that were already picked do not change.

## 0.8.0

### Minor Changes

- 05219b9: `BotFace` has eight more shapes (heart, flower, star, cloud, egg, capsule, pebble and cat), and `BotFaceLook` takes new optional fields: `hair` and `hairColor` with eight big hair styles that fit every shape, `eyes` with six styles, `item` with eight things a bot can hold to tell its job, and `finish` with a shaded, outline or sticker head. `BotFacePicker` sets them all, and its option names can be translated one by one. An item is not drawn on a face smaller than 36 pixels, and hair is cut short below 44.

  `botFaceFor` still deals from the first seven shapes, so a bot with no picked face looks the same after the update.

  `BotRoster` keeps the face of an idle or turned off bot still, so motion in the list points at the bots that are working or waiting for an answer.

## 0.7.0

### Minor Changes

- 3347027: `ChatComposer` and `AgentComposer` have one look: no divider, a round send button and a box that grows with its text up to `composerMaxHeight(window.innerHeight)`. `variant` only sets how tall it starts, two rows with `"default"` or one with `"compact"`, and `AgentComposer` now starts at one. `ModelSelector` takes `variant="quiet"`, the model name in small mono text for a composer's action row, and `ModelSelectorVariant` is exported. `ProgressChecklist` names the status of each step for screen readers (`statusLabels` translates the words) and reports the progress of the running step.

  Fixes: Enter on an open `AgentComposer` menu picks the item without also sending it. A composer that was mounted hidden fits its text when it is shown. The Tailwind v3 preset no longer tints near-neutral colors pink. `Badge`, `DiffViewer` and the list `QuickActionChips` reach 4.5:1 in the default theme. Long titles in `TaskHeader` and labels in `RunningTasksPanel` wrap, long `DiffViewer` lines scroll, and `Sidebar` scrolls under its header and footer.

- 66683d9: Add the components of a team of bots. `BotFace` draws a face with 7 shapes, 10 colors and 8 moods; `botFaceFor(handle)` gives a stable one and `botFaceSvg(look)` returns the same drawing as SVG text. Around it: `BotFacePicker`, `BotRoster`, `BotRosterItem`, `BotStatus`, `BotMessage`, `BotProfileForm`, `NewBotDialog`, `TeamRulesDialog`, `AutopilotSwitch`, `DeleteBotButton`, `BotRoutineList`, `BotRoutineForm` and `BotComputerPanel`. Every component takes data and callbacks, and its texts through `labels`. The motion is part of `styles.css` and is exported as `loopzero-ui/bot-face/animations.css`.

  `AgentProfile` and `AgentHandoff` accept a `face` in place of initials, and `ApprovalCard` accepts `requestedBy`. `AgentComposer` accepts `menuTitles`, so an `@` that lists bots does not open a menu titled Files.

## 0.6.1

### Patch Changes

- c381989: `SlideDeck` no longer drops a key pressed just as a Markdown deck finishes parsing. The deck learned its slide count and moved to its starting slide in an effect that ran after the slides rendered, so a Next pressed in between navigated a deck of zero slides or was undone by the jump to the start. The count and the starting slide now change in the same update as the slides (#44).

## 0.6.0

### Minor Changes

- f54f277: `ChatComposer` takes `variant="compact"`: the textarea starts at one row, grows with its text up to `composerMaxHeight(window.innerHeight)` (eight 24px lines, or 40% of the window when that is taller) and then scrolls. It has no divider above the action row, and the send button is round with an arrow that turns into a round Stop while `running`. `QuickActionChips` takes `variant="list"`, which draws the actions as full-width rows with an icon and one line of text. Both default to the current look (`"default"` and `"chips"`), so existing screens do not change. `ChatComposerVariant`, `QuickActionChipsVariant` and `composerMaxHeight` are exported.

## 0.5.1

### Patch Changes

- c6fbd44: The `markdown`, `slide` and `slide-plugin-*` registry items install `@types/hast` and `@types/mdast` as devDependencies instead of the npm packages `hast` and `mdast`, which are unrelated to the code and pulled an old dependency tree into the app ([#41](https://github.com/getloopscale/loopzero-ui/issues/41)).

## 0.5.0

### Minor Changes

- d091a9c: A `UIMessage` from AI SDK 7 can be passed to `AgentStreamItem`, `ChatMessage` and the other message props without an adapter ([#18](https://github.com/getloopscale/loopzero-ui/issues/18)). The part union now includes `SteeringMessageUIPart` (`type: "steering-message"`), the message a user sends while the agent runs. `ChatMessage` renders its text and file parts inside a bordered block, `partRenderers["steering-message"]` replaces that block, and `isSteeringMessageUIPart` is exported with the other part guards.

### Patch Changes

- 0a958ae: `AgentProfile` draws the `accent` avatar as a lime ring around foreground initials, so it reads apart from the filled `primary` avatar in the dark theme, where both tones are the same lime ([#37](https://github.com/getloopscale/loopzero-ui/issues/37)).
- cee6b1b: `ExportChatDialog` always selects and submits a format from `availableFormats` ([#23](https://github.com/getloopscale/loopzero-ui/issues/23)). When the list changes so that it no longer offers the current choice, such as a dialog that mounts closed and opens with `["json"]` only, the first offered format is checked and `onExport` gets it, instead of `"markdown"`.
- 37f3706: `MentionMenu` calls `onClose` when the pointer goes down outside the open menu, as its prop description says ([#26](https://github.com/getloopscale/loopzero-ui/issues/26)). Before, only Escape dismissed it. A press inside the menu still leaves it open.
- bb8e3b8: `PermissionModal` calls `onDecide("denied")` for every Escape or overlay dismissal that ends an opening without a decision ([#27](https://github.com/getloopscale/loopzero-ui/issues/27)). When the parent closed the modal itself after a button decision, the next dismissal used to close it without calling `onDecide`.
- 0c073a4: Registry items compile after `shadcn add` with nothing else to install. `agent-streaming`, `agent-starting-state`, `build-log-stream`, `agent-error-card`, `auto-compact-notice`, `chat-thread` and `terminal-panel` now bring `live-region-context` with them ([#28](https://github.com/getloopscale/loopzero-ui/issues/28)). `agent-tool-renderer`, which `agent-stream` installs, imports `DataTable` from the copied `data-table` file instead of `compare-values`, and `markdown` declares `shiki`, brings the `env` helper it imports and no longer copies the unused `math` and `mermaid` files ([#29](https://github.com/getloopscale/loopzero-ui/issues/29)). An import from a component's `index.ts` now points at the file that defines each name, so items that import `Toaster` or `SlidePlugin` through a barrel get the right file too.
- 041aa08: `BranchIndicator`, `ChannelCard`, `ExportChatDialog`, `GatewayStatusIndicator`, `RunStatusPill`, `StabilityBundleViewer` and `ThinkingLevelSelector` can be installed from the shadcn registry, like every other component the package exports ([#30](https://github.com/getloopscale/loopzero-ui/issues/30)).
- f4de7c6: The registry's `select` item, which `skill-editor` and other items install, type-checks in a project that uses one of shadcn's Base UI styles such as `base-nova` ([#31](https://github.com/getloopscale/loopzero-ui/issues/31)). The trigger renders its chevron directly, with the same markup as before.
- 2bca00f: A Server Component can import `AgentStreaming` and the other components that use the live region context, from the package root or from their subpaths, and `next build` no longer fails with `createContext is not a function` ([#38](https://github.com/getloopscale/loopzero-ui/issues/38)). `AgentStreaming`, `AgentStartingState`, `AgentErrorCard`, `AutoCompactNotice`, `Skeleton` and `TerminalPanel` now ship as client components. The module that holds the live region context is a client module, so `ChatThread`, `AgentStream` and `AgentToolRenderer` load on the server again, and the package root creates the i18n context on first use instead of when it loads. The `loopzero-ui/slide/plugins/mermaid` entry keeps its `"use client"` directive too.
- fca8502: `SlideDeck` opens the slide the page asked for. A Markdown deck opened at `#/2` shows slide 2 and keeps the hash, and with an empty hash it opens `initialIndex` and writes that slide to the hash, instead of opening slide 1 and replacing the hash with `#/1` ([#20](https://github.com/getloopscale/loopzero-ui/issues/20)). A server-rendered deck opened at `#/2` now hydrates the server HTML and then moves to slide 2, where React used to report a hydration mismatch and rebuild the deck ([#21](https://github.com/getloopscale/loopzero-ui/issues/21)).
- a608e33: `SlideDeck` reveals the items of a `*` list one at a time ([#19](https://github.com/getloopscale/loopzero-ui/issues/19)). A slide opens with those items hidden, each Next press shows one more, and the press after the last item moves to the next slide. Lists written with `-`, `+` or numbers stay visible from the start, and a `* * *` rule no longer counts as a fragment.
- 51d2874: The `fade` and `slide` transitions of `SlideDeck` animate again ([#22](https://github.com/getloopscale/loopzero-ui/issues/22)). Their keyframes now come with `loopzero-ui/styles.css` and `loopzero-ui/styles-v3-legacy.css`, so an app that imports either one gets them, and an app that builds its own stylesheet can import `loopzero-ui/slide-deck/transitions.css`. Reduced motion still turns them off.
- 0386fa7: `parseSlide` reports raw HTML it drops ([#32](https://github.com/getloopscale/loopzero-ui/issues/32)). A slide with `<script>`, `<img>` or any other tag written as HTML now gets one `BANNED_TAG` error per tag name in `errors`, and `Slide` passes it to `onValidationError`. The tag is still left out of the rendered slide and the rest of the slide still renders.
- 9455d50: `Slide` uses the `theme` from the slide's YAML frontmatter when the `theme` prop is not given, and the prop still wins when it is ([#33](https://github.com/getloopscale/loopzero-ui/issues/33)). The frontmatter `lang` now becomes the slide's `lang` attribute, so a screen reader reads the slide in that language.
- 054ebb5: A saved theme other than LoopScale, such as Dracula, shows from the first paint instead of after hydration ([#35](https://github.com/getloopscale/loopzero-ui/issues/35)). `ThemeProvider` now renders its `<style id="loopzero-ui-theme-vars">` with the CSS variables of every theme it was given, so the element is part of the server HTML that `ThemeScript` relies on. It sits next to the provider's children instead of being appended to `<head>` after mount.
- 7d772f3: `ThemeProvider` accepts every theme name that `defineTheme` accepts, capital letters included ([#36](https://github.com/getloopscale/loopzero-ui/issues/36)). A theme named `Corp` used to throw in development and, in production, to be written to the stylesheet as `invalid-theme`, so its colors never applied. `validateTheme` follows the same rule.
- 08eb221: `Whiteboard` with `fitOnLoad` keeps text labels inside the fitted view ([#39](https://github.com/getloopscale/loopzero-ui/issues/39)). The bounding box now counts each text element's width, height and alignment, estimated from its font size and longest line, where it used to count only the point where the text starts.
- 68caebf: `Whiteboard` calls `onValidationError` once per validation failure, as its prop description says, even when the parent passes a new callback on every render ([#40](https://github.com/getloopscale/loopzero-ui/issues/40)). A change to `data` that fails validation again is still reported.

## 0.4.1

### Patch Changes

- 68784e7: Seven props describe what the components do ([#17](https://github.com/getloopscale/loopzero-ui/issues/17)): `AgentComposer.resolveInsertText` keeps a label that already starts with the trigger, `AgentEvent.defaultOpen` sets only the initial state, `HookConfig.title` and `MemoryEditor.title` default to "Hooks" and "Memory", `Slide.markdown` points to the Markdown image syntax because a raw `<img>` is stripped, `SlideDeck.deckId` falls back to React's `useId()`, and `TokenUsageChart.maxBars` caps periods, two bars each with `splitSeries`.

## 0.4.0

### Minor Changes

- 4a0f839: `LaneBoard` draws lanes of the board's own, each with an `id`, a `label` and a `tone`, next to the four states it had ([#16](https://github.com/getloopscale/loopzero-ui/issues/16)).

## 0.3.1

### Patch Changes

- 72ea2a3: `Table`, `EmptyState`, `Skeleton` and `Pagination` are exported from the package root and from `loopzero-ui/table`, `loopzero-ui/empty-state`, `loopzero-ui/skeleton` and `loopzero-ui/pagination`, with `TableProps`, `TableCellProps`, `TableHeaderCellProps`, `PaginationProps` and `computePageRange` (#11). They shipped in 0.3.0 without an export, so an app that used one of them from `@getloopscale/ui` could not drop the kit. `codemod/primitives-to-loopzero-ui.mjs` now moves these names too. `llms.txt` states the current version again; 0.3.0 shipped saying 0.2.1.

## 0.3.0

### Minor Changes

- 7428acc: The generic primitives are part of `loopzero-ui`, and `@getloopscale/ui` is no longer a peer dependency. `Button`, `Input`, `Textarea`, `Label`, `FormField`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Dialog`, `Sheet`, `DropdownMenu`, `Tooltip`, `Toast`, `Toaster`, `useToast`, `Alert`, `Badge`, `Card`, `Progress`, `Sidebar`, `TopNav`, `DataTable`, `CodeBlock`, `CopyButton` and `TaskHeader` keep their names and props and are exported from the package root and from their own subpaths (`loopzero-ui/button` and so on). They come from `@getloopscale/ui` 0.38.0, which was published under Apache-2.0; `NOTICE` records the origin.

  An app that imported these from `@getloopscale/ui` moves its imports with `node node_modules/loopzero-ui/codemod/primitives-to-loopzero-ui.mjs <files>`. The codemod splits a mixed import, leaves names that did not move where they were, and reports how many files it changed. The old `split-getloopscale` codemod is removed. Cloud and PaaS dashboard components and the auth screens are not part of this package, and the `login` and `loopcode-shell` example screens are gone with them.

- 7428acc: `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` and `useDefaultLayout` lay out panes whose sizes the user drags (#10). The handle has `role="separator"`, takes focus, moves with the arrow keys and reports its position in `aria-valuenow`. `minSize`, `maxSize` and `defaultSize` take pixels as a number and percent as a string. `useDefaultLayout({ id })` keeps the layout in `localStorage` under that id, and with `panelIds` each set of rendered panes keeps its own layout, so a pane that is hidden and shown again comes back at its size. The group is built on `react-resizable-panels` 4, now a dependency, and is also available as `loopzero-ui/resizable`.

## 0.2.1

### Patch Changes

- 1cd7c1f: An app's responsive variant now applies over a base class the library ships (#1). `<Button className="md:hidden">` hides the button from 768px, and `hidden lg:flex` shows the element from 1024px. `dist/components.css` keeps its base utilities in `@layer components` and its variants in `@layer utilities`, so the app's utilities sit between the two, as they would in a single Tailwind build. The library's own variants, such as `md:flex` on an element that also has `hidden`, still win over the app's base classes.
- ab70ea4: `CodeBlock` shows the dark theme's token colors when an ancestor has the `.dark` class (#2). Shiki wrote the dark color as `--shiki-dark` and no shipped CSS read it, so code on a dark page kept the light palette. `tokens.css`, which `styles.css`, `styles-v3-legacy.css` and `preset.css` import, now switches `CodeBlock` tokens to `--shiki-dark` under `.dark`. Slides highlighted by the Shiki plugin are not affected.
- 8d4fb15: `Markdown` and `parseMarkdownToReactSafe` now warn in development when the optional parser packages are missing (#3). The text still renders as plain text, and the console gets one message per page load that names the packages that failed to load and the `npm i` command for them. Before, the raw Markdown appeared with nothing in the console. Production builds stay silent.

## 0.2.0

### Minor Changes

- fc0960c: `loopzero-ui/provider` exports `LoopZeroUIProvider`, `ThemeProvider`, `ThemeScript`, `useTheme`, `defineTheme`, `builtinThemes` and `loopscale` without the rest of the package. The root entry also loads the slide and whiteboard schemas, which build zod objects when the module runs, so an app that wraps itself in the provider through the root ships zod on every page. Import the provider from `loopzero-ui/provider` to leave that out.

## 0.1.0

First release as `loopzero-ui`, without the npm scope.

### Minor Changes

- The default theme is now `loopscale`, the LoopScale brand.

  #### Changed

  - Every component renders in the brand palette with no configuration: paper `#F4F3EF` and ink `#16191A` in light, ink `#111415` and bone `#E7E6E0` in dark, and lime `#C4E34F` as the one brand color. `tokens.css` carries these values, and `loopscale` (exported from the package root, first in `builtinThemes`) carries the same ones for `data-theme="loopscale"`.
  - `ThemeProvider` and `ThemeScript` default to `defaultTheme="loopscale"`. If you pass `defaultTheme="violet-forge"` or store that name, change it to `loopscale`.
  - `primary` is the brand color where it has to work as text: lime in dark, olive `#556B00` in light. `accent` is lime as a fill with ink text on top. Badges that used `accent` as a text color are now solid lime chips.
  - Fonts are Hanken Grotesk (text and headings) and JetBrains Mono (code and labels), self-hosted as variable woff2 files with their OFL license texts. `fonts-cdn.css` loads the same two families from Google Fonts. The bundled alternative themes that used the previous fonts use these too.
  - The brand is flat: `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-glow` and `--shadow-glow-strong` are `none` by default (a theme can still set them). Radii follow the brand: `--radius-md` is 7px, `--radius-xl`, `--radius-2xl` and `--radius` are 10px, and `--radius-full` is 999px. Heading tracking is lighter, tuned for Hanken Grotesk.
  - The native scrollbar is neutral instead of tinted with the brand color.
  - The slide theme is `loopscale` (`loopzero-ui/slide/themes/loopscale.css`), and its accent follows `--primary`.
  - `.bg-dotted-violet` and `.bg-dotted-violet-strong` are renamed `.bg-dotted-brand` and `.bg-dotted-brand-strong`.
  - `styles-v3-legacy.css` no longer wraps the tokens in `hsl()`. The tokens are complete colors, so those declarations were invalid and the body background, text color, focus ring and selection never applied.

  #### Removed

  - The `violet-forge` theme (`violetForge`) and the `falcon-red` theme (`falconRed`), with their slide theme `slide/themes/violet-forge.css` and the previous font files. `builtinThemes` now has ten entries.

## 1.14.2

### Patch Changes

- e921a22: The default tool registry renders the string results of `shell_exec`, `git_diff`, `read_file`, `list_dir` and `apply_patch` through the sdk-tools adapters instead of raw JSON, and `defaultClassifyTool` matches exact names and whole-word hints, so `thread_summary` and `execute_sql` are no longer misclassified.

## 1.14.1

### Patch Changes

- 9ad14ca: `parseUnifiedDiffToHunks` reads `@@` hunk offsets, shows git header lines as meta, and ignores the trailing newline.
- 9db4f45: `useAgentStream` resets to an empty state when its source changes, and accepts a `() => AsyncIterable` factory so each mount opens its own iterator and survives React StrictMode's double mount.

## 1.14.0

### Minor Changes

- 0884989: `ContextWindowBar` shows an unknown window (`total <= 0` or not finite) as "unknown" with a neutral tone instead of 100% or `NaN%`. The default `warnAt` is now 0.75 to match `contextPressure`. New props `pressure` and `estimated`.

### Patch Changes

- cd3eb9b: `AgentComposer` opens the command menu only for a `/` at the start of the first line, until the first whitespace, and Enter submits whenever the open menu has no matching item. A message with a path like `/tmp/out` can be sent, and `run /c` is no longer replaced by `/clear`. `@` and `#` mentions still work mid-sentence.

## 1.13.1

### Patch Changes

- 079085a: `useAgentStream` now streams text from the SDK's `"text-delta"` event (`"text_delta"` still works). When a run ends with `done` or `error`, tools still running are marked failed and later events are ignored.

## 1.13.0

### Minor Changes

- 9f78bca: Add an i18n layer so a surface can switch language. Wrap your app in `<I18nProvider locale="sv" catalogues={{ ... }}>` (built-in `en` and `sv` catalogues are merged with yours; `locale` defaults to `"en"`), then call `useI18n()` to get `{ locale, setLocale, t, formatNumber, formatDate }`. `t("chat.send", { name })` looks up a key and interpolates `{name}` placeholders, and `setLocale("sv")` switches language at runtime. Without a provider, `useI18n()` falls back to English. The `translate`, `formatNumber` and `formatDate` helpers, the `en`, `sv` and `defaultCatalogues` catalogues, and the `Messages`, `Catalogues`, `TranslateParams`, `I18n` and `I18nProviderProps` types are exported too.

## 1.12.2

### Patch Changes

- 990cd4c: `theme-provider` and `token-usage-chart` now ship every file they import

  A consumer running `shadcn add theme-provider` received seven files, one of which imported three
  modules that were not in the payload and re-exported seventeen more. `token-usage-chart` shipped one
  file importing a second. Both were broken on install and nothing said so.

  Measured on this registry: **27 same-directory imports across 2 of 100 artifacts**, every one a
  runtime import rather than `import type`. `theme-provider` goes from 7 files to 25 — the transitive
  closure of what `themes/index.ts` actually needs, since that file is not a barrel: it defines
  `builtinThemes`, which `loopzero-ui-provider` consumes.

  `registry:validate` now refuses the state that allowed it. The two other relative shapes were
  already covered and this one was covered by nobody: `..` is refused outright, and `@/…` resolves
  through `registryNameFromTarget`, which then demands the owning item be in `registryDependencies`.
  `./density` matched neither, so nothing asked whether the file was there at all.

  The check accepts a path shipped by a **declared** `registryDependency` rather than only by the
  artifact itself. That is not a loophole — the consumer installs that item too, so the file arrives —
  and without it the check pushes an author toward declaring the same file in two artifacts, which is
  worse than the gap it closes: two artifacts then write the same path on install. Found by making
  exactly that mistake: satisfying the first version of the check duplicated `lib/cn.ts`, `lib/env.ts`
  and `lib/safe-href.ts`, and the fix was to declare `safe-href` as a dependency instead.

  Verified the check arms rather than merely passing: injecting `import … from "./a-file-nobody-ships"`
  into a built artifact exits 1 and names the path; removing it exits 0.

## 1.12.1

### Patch Changes

- 1e275f2: the mode toggle's label and icon no longer disagree with the server

  `ThemeSwitcher` reads `mode` in three places and only one of them was guarded. The `sr-only` live
  region was fixed earlier; the toggle button's `aria-label` and the icon were not, and both diverge for
  the same reason — the server has no `mode`, so it renders `defaultMode` while the client may render
  something else.

  The icon was the worse half. `<Moon>` and `<Sun>` are different components with different SVG
  children, so the mismatch was structural: React discarded the server markup and rebuilt the whole
  tree, which is the value of SSR thrown away on every page load.

  Measured in a real browser against the published 1.12.0 — Chrome over CDP, a built scaffold, the
  loopzero repo's `scripts/probe-hydration.mjs`:

  |                     | uncaught exceptions           |
  | ------------------- | ----------------------------- |
  | 1.12.0 as published | 1 — React #418, `args[]=HTML` |
  | with this change    | **0**                         |

  Guarded the same way the live region already is, rather than inventing a second pattern. That choice
  has a property worth naming: `mounted` is false on the server AND on the client's first render, so the
  two agree by construction and it does not matter what makes `mode` differ afterwards.

  No layout shift — `size-9` is on the button, the placeholder is `size-4`. The button stays operable
  while unmounted and carries a mode-neutral label until it knows which way it toggles.

## 1.12.0

### Minor Changes

- f0b15d4: A chat message's markdown renders through this package's own element defaults instead of bare tags.

  `slideMarkdownComponents` shipped as the default of `<Slide components>` and was wired in exactly one
  place — the slide primitive. It appeared nowhere on the chat path, where `<ChatMessageResponse>`
  passed a map holding only `code` and `pre`. So every default this package wrote applied to the slide
  surface and none to the chat surface, which is the markdown surface a scaffolded application actually
  renders. A `![]()` in an assistant's reply became a bare `<img>` with no `loading="lazy"` and no
  `decoding="async"`, fetched and decoded eagerly however far below the fold it sat, while tokens were
  still streaming in.

  This is a performance and accessibility fix, not a security one. `parseMarkdownToReact` sanitizes with
  `allowDangerousHtml=false` and the schema strips `target`, so a markdown link on this path could never
  open a new browsing context and no `window.opener` was ever exposed. The `rel="noopener noreferrer"`
  an external link now carries is defence in depth, for the reason the slide default already records:
  the sanitize baseline is safe and its extension point is not.

  Consumers rendering `<ChatMessage>` or `<ChatMessageResponse>` see two added attributes on markdown
  images and one on external markdown links. Nothing is removed and no prop changed, so the only code
  that can notice is a test asserting on exact rendered markup.

  The defaults are supplied at the chat surface rather than merged inside `parseMarkdownToReact`. The
  parser keeps handing a caller's `components` map through untouched: merging underneath it would change
  what the parser returns for a caller that passed no map at all, which is wider than the gap being
  fixed, and it would give this package a third answer to merge-vs-replace beside `<Slide>`'s deliberate
  replace. `<Slide>` is unchanged — a supplied map still replaces the defaults there rather than merging
  with them.

- 76699e5: `SlideDeck` accepts a `components` map and forwards it to every slide it renders.

  `Slide` has accepted `components` — a map of markdown element renderers — as public API since the
  primitive shipped. `SlideDeck` never declared it, so an application that renders a deck rather than
  a single slide had no way to supply its own anchor or image renderer. The seam existed on the
  primitive and was unreachable through the composite every consumer actually uses.

  Nothing changes for a deck that passes nothing: the composite forwarded no value before, so the
  primitive's default was already in force, and it still is. What becomes possible is overriding it.

  The map reaches all five renderers a deck mounts — the slide on screen, both presenter previews,
  each thumbnail and the hidden print container — so a supplied renderer cannot apply on screen while
  the print output and the thumbnail rail quietly keep the defaults.

  The prop is typed from the primitive rather than restated, so the two cannot drift apart: whatever
  `Slide` accepts, a deck accepts.

  As on the primitive, a supplied map REPLACES this package's defaults rather than merging with them.
  A deck passing `{ a: MyLink }` also gives up the built-in `img` renderer and the `loading="lazy"`,
  `decoding="async"` and `alt` normalisation it applies — and `components={{}}` gives up all of them
  while supplying nothing. Pass a memoised map: a new object identity on every render re-parses every
  slide.

### Patch Changes

- fa9109a: `SlideDeck` now relays `plugins` to the thumbnails and the presenter view, not just to the main
  viewport.

  `plugins` was already public API and already carried on `DeckContext`, and both its docblocks
  promised it reached "every inner `<Slide>`". Three of the five inner renderers never received it:
  the thumbnail strip and both presenter previews read the context without it. A plugin that is
  absent does not degrade to unstyled output — it degrades to raw source, because the sanitizer
  strips tags no plugin declared. So a deck using the math or mermaid plugin showed the presenter a
  literal `$$…$$` while the audience saw the rendered form, and rendered every thumbnail as a block
  of code-fence text instead of the shape the slide actually has.

  Passing no `plugins` behaves exactly as before, and a deck that passed them already rendered the
  main viewport correctly — what changes is that the other three renderers now agree with it.

- 386e7d1: a `<Slide>` inside a deck cannot be rendered without the deck's relay

  `SlideDeck` gained a `components` seam (B-286) and already had `plugins` (B-288), and both were
  relayed by writing the same four props at every render site. Five sites carried the same block, and
  duplication was the mild half: the real cost is that a SIXTH site added later inherits nothing — it
  renders a `<Slide>` that silently drops the deck's overrides, which is the defect both items were
  filed to fix.

  `<DeckSlide>` reads the relay from context, so a caller says which markdown and which label and
  cannot say "without the deck's overrides" — that is not a decision a site inside a deck is allowed to
  make. Four of the five sites now go through it.

  The fifth is `PrintContainer`, and it stays as it was: its own comment states that it is drilled
  rather than context-read and never calls `useDeckContext()`. Converting it would have thrown.

- 99f8fbc: the markdown element defaults are delivered to the consumer, by both the slide and the chat

  `chat-message` imported the shared element-defaults map with a relative specifier that climbed out
  of its own directory (`../../primitives/slide/markdown-components`). `registry:validate` refuses any
  inlined import starting with `..`, because a component copied into a consumer's project has no such
  path to climb — so `Static gates` was red, and `CI` with it.

  Measuring the fix found the other half, which predates it: the **slide** artifact referenced that map
  too and never shipped it. Its specifier was `./markdown-components`, which the validator allows
  because it does not start with `..` — and the artifact carried 16 files, none of them the map. So a
  consumer installing `slide` got a component importing a file that was not there.

  Both descriptors now declare the map with the target `lib/markdown/element-defaults.tsx`, which puts
  it in the build's rewrite table and in the copied file set. The artifacts carry 17 and 18 files, the
  import resolves to `@/lib/markdown/element-defaults` on both paths, and `registry:validate` passes
  for 100 items.

## 1.11.0

### Minor Changes

- f1dc64d: `Slide` renders markdown through this package's own components instead of bare tags.

  `components` was already public API and nothing supplied a default, so every consumer that did not
  pass one rendered a user's markdown as raw `<a>` and `<img>`: a link opening wherever its href
  pointed, with no `rel`, and an image with no `alt` and no lazy loading. The default now passes every
  href through `safeHref`, gives an external link `rel="noopener noreferrer"`, and gives an image an
  empty `alt` rather than none when the markdown omitted it.

  Passing `components` still replaces the default wholesale — it is a fallback, not a merge, so an
  application that supplied its own map behaves exactly as before.

### Patch Changes

- f1dc64d: `ThemeSwitcher` no longer triggers a React hydration mismatch.

  Its screen-reader announcement rendered `mode` as a text node, and `ThemeProvider` resolves `mode`
  from `localStorage` and `prefers-color-scheme` inside an effect. The server cannot know either, so
  it rendered the default and the client frequently rendered something else — a mismatch by
  construction, which React answers by discarding the server markup for that subtree (minified error
  #418).

  The announcement is now empty until the component has mounted, so the server and the client's first
  render agree. Nothing a sighted user sees changed, and the announcement still fires on every
  subsequent change.

## 1.10.2

### Patch Changes

- 49fc15b: Built-in themes no longer inject a `<link>` to Google Fonts.

  Ten of the eleven use Geist and Geist Mono, which this package already self-hosts: `styles.css`
  imports `fonts.css`, whose six `@font-face` rules point at woff2 that ship in the tarball. The CDN
  link was therefore redundant — and not harmless, because loopzero's default CSP is
  `style-src 'self' 'unsafe-inline'`, so the browser blocked it and logged a violation on every page
  load.

  Verified in a browser rather than by reading the bundle: with the link blocked, `document.fonts`
  already reported Geist 400/500/600 `loaded` and `body` computed to `Geist, -apple-system, …`. The
  fonts were arriving from the package the whole time; the request bought nothing.

  `fonts.css` had documented self-hosting as the default since HIGH-002 / D6. The decision landed in
  the CSS and never reached the theme registry.

  `classicPaper` keeps its `fontUrls`: Inter and JetBrains Mono are not among the self-hosted faces,
  so dropping them would leave that theme on system fonts. A consumer choosing it must widen both
  `style-src` and `font-src`, and the theme now says so.

  Also removed a `fontUrls: input.fontUrls ?? violetForge.fontUrls` fallback in `defineTheme` that
  resolved to `undefined` once Violet Forge stopped carrying any, while reading as though a default
  existed.

- 741e426: The barrel contract gate no longer fails for a reason other than the one it measures.

  Each of the two cases loaded the compiled barrel on its own, under the timeout vitest sizes for
  unit tests. Under runner contention this overran: four failures, all on the branch with the most
  simultaneous pushes, while the others passed. The message said "Test timed
  out", which sounds like infrastructure and invites a re-run instead of a look. A gate that people
  learn to re-run is no longer a gate, and this one measures something real: a symbol missing here is a
  consumer whose build is already broken.

  The import now happens once, with a ceiling proportional to what it does. The ceiling does not exist to
  accommodate slowness: if this import ever really takes a minute, that is a defect and the ceiling
  catches it.

## 1.10.1

### Patch Changes

- e80503a: The release no longer needs a manual step for its own tests to run.

  The "Version Packages" PR was born blocked: GitHub does not start workflow runs from events
  authored by `GITHUB_TOKEN` (otherwise a workflow would trigger itself in a loop), and the PR
  arrived with none of the required checks running and no way to satisfy them. Someone had to
  close and reopen it to trigger them as a human event, on every release.

  The workflow now issues a short-lived token from a GitHub App. What that costs is stated where it is
  read: the App's private key is a long-lived secret, smaller than the personal token this
  avoids, and npm publishing is still OIDC with no token at all.

- 0103373: `ThemeProvider` no longer stores a theme or a mode it never applied. An app that ships its own theme kept its palette on the second visit instead of falling back to the kit's light one, and `respectSystemMode={false}` now actually prevents the operating system from deciding the mode. Two causes, fixed independently: state that disagreed with the theme on screen, and persistence that fired on any state change rather than on a human decision.

## 1.10.0

### Minor Changes

- 42024ef: The typeface control takes your own stack, not only a preset.

  Presets keep the three faces agreeing with each other and cover the common case. They cannot cover
  the case a design system exists for: a company with its own type does not want "Geometric", it wants
  its own, and a control that cannot express that is one people fork around.

  Each slot — display, body, mono — takes a stack, and overrides the preset for that slot alone, so a
  custom display face can sit over a preset's body and mono rather than forcing all three to be
  re-entered. Blank means unused; whitespace is dropped rather than emitted, because an empty
  `font-family` erases the face instead of leaving it.

  **Validated before applying, not after.** The provider throws on a stack that could break out of the
  declaration — correct for a theme written in a file, and wrong for a field somebody is still typing
  into, where `Font (Bold)` would take the page down on the `(`. The field keeps what was typed, marks
  it with `aria-invalid`, and the theme receives it once it would survive injection.
  `isValidFontFamily` is exported for anything else collecting one.

- cc6fc50: Density reaches the controls, and the editor moves it with the spacing.

  **`useDensity` controlled nothing.** It set `data-density` on `<html>` and injected
  `--loopscale-control-h` / `--loopscale-control-px` under each value, and `density.ts` documented form-control
  variants reading them. A grep for those variables across `src/components` returned zero matches: the
  switch worked, the CSS was correct, the tests asserted the injection, and no pixel moved. The `md`
  tier of ten controls now reads them, with the current value as the fallback so nothing changes for a
  consumer who never touches density. `h-8` tiers stay fixed, as `density.ts` says they should — an
  explicit size beats density.

  **The editor moves both mechanisms.** Density is one decision to the person making it, and was two
  in the implementation: `--spacing` (a theme token) scales `p-*`/`gap-*`/`m-*`, `data-density` sets
  control height. Choosing "compact" tightened the layout and left every input at its comfortable
  height. They stay separate mechanisms — `useDensity` still works on its own, without the editor —
  but the editor's one control now drives both.

  **Not covered:** `@getloopscale/ui` has 26 fixed control heights of its own and does not know about these
  variables. Density stops at the boundary between the two packages, which is a real limit rather than
  an oversight to discover later.

- 3736604: The editor writes both modes, and offers a typeface.

  **Both modes.** It held one palette — the mode being edited — and emitted `{}` for the other, which
  inherits from Violet Forge. That is the silent one-sided theme `defineTheme` warns about
  (getloopscale/loopzero-ui#81), produced by the tool built to prevent it: somebody who tuned dark and
  switched to light would have found their work replaced by another product's palette. Both scales are
  now held and both are emitted, seeded from the active theme so an untouched mode carries what it
  already had.

  **Typeface.** Four presets — system, geometric, editorial, monospaced — plus `inherit`, which emits
  nothing so `tokens.css` keeps its own faces. Named sets rather than three free-text fields, for the
  same reason elevation is a preset: a display serif over a geometric body over a slab mono is three
  decisions that have to agree. Every stack ends in a generic family, and nothing here loads a webfont
  — `fontUrls` is where a theme asks for one, and a typeface picker that quietly fetched from a third
  party would be a surprising thing for it to do.

- 3fc622a: Every token the package declares can be set through `Theme`.

  Thirteen `--space-*` steps and `--stagger` were declared in `tokens.css` and had no field. Nothing
  inside the package reads them, which is what kept it invisible — they exist for a consumer writing
  `var(--space-6)` in their own CSS, and a consumer holding a `Theme` object had no way to move them
  without writing a stylesheet that outranks ours. That works, and it is not what a design system
  should ask of somebody already holding the API.

  `space` and `motion.stagger` close it.

  The completeness is now a test rather than a claim: `token-coverage.test.ts` reads every `--token`
  out of `tokens.css`, emits a theme that sets every field the API exposes, and fails naming any token
  the two do not share. A token added tomorrow without a field fails there instead of being found by
  whoever needed it.

### Patch Changes

- 8a6669e: `readStoredTheme` — the half that makes a saved theme actually apply.

  `useStoredTheme` restored a theme from an effect, and an effect is too late: `ThemeProvider`
  resolves the active theme NAME in its own effect, from its own storage key, and falls back to the
  default for a name it has no theme for. Measured after a reload — the palette was in `localStorage`,
  the "forget it" affordance appeared, and `data-theme` was the built-in theme. The registry had it;
  the page did not.

  `readStoredTheme(key)` reads synchronously, so a consumer can hand the theme to the provider on the
  way in and fix the ordering rather than race it:

  ```tsx
  const stored = readStoredTheme("my-app:theme")
  <ThemeProvider themes={stored ? [base, stored] : [base]} defaultTheme={stored?.name ?? base.name}>
  ```

  It shares its parsing with the hook, so the two cannot disagree about what counts as a valid stored
  theme, and returns `undefined` on a server where there is no storage to read.

## 1.9.0

### Minor Changes

- 70aacbd: The editor covers the whole theme, and a theme built in it survives a reload.

  **Every colour token has a control.** It showed eleven of the thirty-three required tokens, which
  made "customise your theme" a screen that quietly could not — the other twenty-two were editable
  only by writing a theme file. They are grouped by the question a person is answering (surfaces,
  brand, neutrals, semantic, status) with only the first open, using `<details>` so the keyboard and
  screen-reader behaviour of a disclosure comes from the browser rather than from a reimplementation.
  The three optional tonal variants stay absent: they are derived in CSS from their base, and a
  control would silently stop that derivation.

  **Elevation and motion have controls.** As presets rather than a shadow-per-slot or a
  duration-per-slot grid — five shadows that do not agree with each other read as a bug, not as a
  theme. `inherit` emits nothing, so `tokens.css` keeps composing shadows from the palette; `flat`,
  `soft` and `strong` replace the language outright. `none` for motion sets durations to zero rather
  than removing transitions, so a component still lands in its final state, and it is not a
  substitute for `prefers-reduced-motion`, which `global.css` honours regardless.

  **`useStoredTheme`** persists a theme across reloads and restores it on mount. A hook rather than
  something the editor does by itself: `ThemeEditor` hands back a `Theme` and has no opinion about
  where it lives, and baking `localStorage` in would make one case free and the others a fork. It
  ignores a truncated write, an object of the wrong shape, and storage being unavailable — each with
  a development warning rather than a crash.

## 1.8.0

### Minor Changes

- 8a3c5e4: `deriveColorScale` builds a whole palette from one colour, and the editor offers it.

  Asking somebody to choose twenty-nine colours is asking them to be a designer. Choosing one and
  deriving the rest is what Radix and Material 3 do, and it only works in a perceptual space —
  lightening in HSL changes how saturated a colour _looks_, so a scale built that way drifts in ways
  the numbers do not show. Every step here moves OKLCH lightness and leaves hue alone.

  **The pairs that carry text are solved, not assigned.** `primary-foreground` is whichever of
  near-black and near-white clears the threshold against `primary`; when neither does, `primary` is
  walked in lightness — 0.02 at a time, away from the mode's own background — until one of them does.
  A derived palette that fails WCAG is exactly what the audit exists to reject, so producing one would
  be a strange thing for this package to do.

  **It targets 4.5:1 where labels sit**, above the 3:1 the audit demands of those surfaces. The audit's
  threshold is right for judging a hand-written theme and too loose for generating one. It is also
  what makes the walk do anything: at 3:1 there is no lightness where neither near-black nor
  near-white reads, so a derivation aiming only at the floor would never move a surface.

  Semantic colours keep fixed hues — a destructive action does not turn green because the brand did —
  and the neutrals carry a trace of the brand's hue, which is what stops a palette reading as "a
  colour on top of Bootstrap".

  Covered by a sweep of eleven seeds across two modes, including yellow, near-black, near-white, and
  one measured to sit inside the band where neither text candidate works.

## 1.7.1

### Patch Changes

- 9550c78: The editor's heading honours `labels.heading`.

  `1.7.0` added the label, documented it, and left the JSX rendering the literal `"Theme"` — so a
  translated editor showed one English word in its title. A label that is defined and never read looks
  like support for translation and is not.

  The test that now covers it overrides every label with a marker and asserts no default string
  survives in the rendered output, which catches any label added later and forgotten in the same way.
  Its markers deliberately avoid the English words themselves: `«needs»` would match the very
  assertion looking for `needs` and report the test's own marker as a defect.

## 1.7.0

### Minor Changes

- 8d2a986: `ThemeEditor` takes its copy as a prop, and offers density alongside corners.

  **Labels.** The component hard-coded its own strings, which made it usable only in the language it
  was written in — it shipped into a Portuguese product and rendered "Save theme" in the middle of it.
  For a component library that is the difference between adoption and a fork.

  `labels` accepts a subset, and nested groups merge one level: translating two colour names does not
  mean restating eleven. The strings that depend on state take the state — `subtitle(mode)`,
  `belowMinimum(count)`, `needs(minimum)` — rather than being assembled from fragments, which is what
  makes a translation that has to reorder them possible.

  **Density.** One radio group writes `--spacing`, and every `p-*`, `gap-*` and `m-*` utility moves
  with it, because they all compile to `calc(var(--spacing) * n)`. A whole-UI rhythm control for one
  custom property.

  Corners and density are separate radio groups with separate `name`s. Sharing one would mean
  choosing a corner clears the density, which is asserted rather than assumed.

## 1.6.1

### Patch Changes

- ce362d7: `ThemeEditor` and the contrast helpers are actually importable.

  `1.6.0` announced them and did not export them. They were added to `themes/index.ts`, but
  `src/index.ts` re-exports by explicit list, so `import { ThemeEditor } from "loopzero-ui"` resolved
  to `undefined` — the code shipped, bundled and tested, and could not be reached.

  Every gate passed, which is the part worth fixing rather than the missing line. `barrel-exports.test.ts`
  already covered this defect for themes by name, because it happened in `1.4.0` with `falconRed`; it
  now derives from the module and asserts that every runtime value the themes barrel exposes reaches
  the package root, so the next addition is covered by existing.

  Two deliberate exclusions are named in that test rather than filtered by a naming rule: `hexToHsl`
  and `rgbToHslLegacy`, both `@deprecated` in favour of the OKLCH helpers, stay reachable from the
  themes module and out of the root. A second assertion checks they are still real exports, so the
  exclusion list cannot rot into a typo that silently widens the gate.

## 1.6.0

### Minor Changes

- 88781f5: A theme can now change shape, and there is an editor that will not hand back a palette nobody can read.

  **Radii defer to runtime variables.** `tokens-v4.css` is built on one rule — every `@theme` entry
  aliases back to the variable `<ThemeProvider>` mutates — and the radii broke it with literals, under
  a comment asserting Tailwind v4 "reads the value directly". It does not; it reads whatever the token
  says. The cost was total and silent: `.rounded-xl` compiled to `border-radius: 14px`, so the
  documented `--radius-*` variables were inert and radius was the only token in the set a theme could
  not move. Measured in Chrome after the change, writing one property on the root takes a card from
  14px to 0px to 999px and back (getloopscale/loopzero-ui#88).

  **`Theme` gained `radius`, `spacing`, `shadows` and `motion`.** Unlike the colour scales these do
  not inherit from Violet Forge: an omitted key emits nothing and `tokens.css` stands. Colour has to
  be complete — a palette missing `background` is not a palette — but shape is a set of independent
  adjustments, and inheriting them would mean a theme that only wants square corners silently adopts
  another theme's spacing and elevation. Values go through the same allowlist the colours do, because
  they are interpolated into a `<style>` element just the same.

  **`ThemeEditor`** builds a theme live — every change applies through `registerTheme`, no rebuild —
  with a WCAG audit running beside it. Committing an unreadable theme is blocked; `allowFailing` opts
  out in code rather than letting a person click past it.

  **`contrastRatio`, `auditColorScale` and friends** ship for that audit, dependency-free. The build
  already gates the built-in themes with `culori`, but that cannot help someone choosing a colour in a
  UI — and adding 30kB to every consumer's bundle for one cube root and a matrix multiply is the wrong
  trade. The OKLCH conversion is checked against `culori` in the tests, where it is a devDependency.

  The runtime pair list is checked against the build gate's, so an editor cannot bless a theme the
  build would reject.

## 1.5.1

### Patch Changes

- 9bc0281: `defineTheme` warns when a theme paints one mode and omits the other entirely.

  `defineTheme({ name, dark: {...} })` merges over Violet Forge, so every light-mode key comes from
  Violet Forge — and `ThemeProvider` follows the system preference by default via
  `respectSystemMode`. A theme that defines only `dark` therefore renders as a different product for
  every visitor whose system is set to light: different background, different accent, different
  brand. It is a valid `Theme`, so nothing in typecheck, lint, tests or build sees it; it surfaces
  only when somebody opens the app in the other mode (getloopscale/loopzero-ui#81).

  The existing caveat covered a different case — one key overridden on one side, which yields two
  different colours. This one is the whole palette, and it now warns in development, naming how many
  colours were set and what the other mode falls back to.

  Pass an empty object (`light: {}`) to declare the inheritance deliberate and silence it. A
  name-only alias of Violet Forge stays silent, since nothing was lost.

- 9bc0281: `ToolsList` stays readable in a narrow panel.

  The enablement chip was its own `auto` grid column, and an `auto` column never yields width.
  Measured in Chrome at a 300px side panel, a row resolved to `32px 63px 104px`: the chip held
  104px while the tool name and its description shared 63px between them. The name overflowed onto
  the chip and the description wrapped roughly one word per line — 398px tall for a single sentence.
  Only the content was ever sacrificed; the chip stayed at 104px at every panel width tested, so the
  component needed a ~450px panel to be legible, which is no longer a side panel
  (getloopscale/loopzero-ui#80).

  The chip now shares the content column, inside the wrapping row that already held the name, source
  and badge. It keeps its place at the end of that line when there is room and drops to the next line
  when there is not, and the description always spans the full content column. The same row at 300px
  now resolves to `32px 179px`: the description is 179px wide and 133px tall.

  Long tool names break instead of overflowing.

- 9bc0281: Pre-publish gate: every relative import in the tarball must resolve to a file the tarball ships.

  `1.4.1` was published with a `dist/index.js` importing four chunk files the package did not
  contain — 92 shipped against 96 referenced — and nothing detected it. The existing gates could not:
  `test` and `test:contract` import from the working tree, where the chunks were present, and
  `validate-exports.mjs` asks whether the entry loads here rather than whether the artefact is whole.
  The defect only appeared when a consumer bundled the package (getloopscale/loopzero-ui#79).

  `validate:packaged` asks the cheaper question of the thing actually published: `npm pack --dry-run
--json` for the file list npm itself computes, then every static relative specifier inside those
  files must land on one of them. Offline, no consumer, no network. It runs in `prepublishOnly` and
  in `quality:gates`.

  Verified against the real defect: removing one chunk from `dist/` fails the gate naming
  `dist/index.js → ./chunk-….js`, the same shape as the original report.

## 1.5.0

### Minor Changes

- 96f2e6f: Design system tokens can now be overridden by the consumer, and the documentation now
  describes the API that exists.

  **Theming (getloopscale/loopzero-ui#72).** The palette (`:root` and `.dark` in `tokens.css`) sat outside
  any cascade layer. Unlayered CSS beats every rule inside layers, regardless of
  specificity, so a consumer could not override a single token from their
  own stylesheet: not with `@layer base`, not by repeating our selector (the package is injected
  twice, and document order favored us). The failure mode was silent: `var(--card)`
  kept resolving, to OUR value, and an app could run on the wrong theme with nothing
  revealing it.

  The palette is now declared in `@layer theme`, the first in the canonical order this package already
  published. It still applies at document level and still precedes the preflight, but now
  the consumer wins by default. The `forced-colors` (WCAG 1.4.1) and `prefers-reduced-motion`
  (WCAG 2.3.3) blocks deliberately stay outside any layer: accessibility is not negotiable per palette.

  **Documentation (getloopscale/loopzero-ui#73).** `llms.txt`, which calls itself "factual ground truth",
  documented `<ThemeProvider initial=… extra=…>` and `defineTheme({ mode, palette })`: four names that
  never existed, so code written from it does not compile. It also said 10 themes when 11 were
  published, and the version was two minors behind. On top of that, nothing in that file mentioned
  `@getloopscale/ui`, where the generic primitives live (`Sidebar`, `DataTable`, `Select`, `Badge`,
  `EmptyState`…), so a reader looking for them rewrote them by hand.

  Fixed, and covered by tests: `scripts/llms-txt.test.ts` compares the documented props with the ones
  declared in code, the theme count with `builtinThemes` and the version with `package.json`.
  `src/styles/token-override.test.ts` ensures no palette token is ever emitted outside
  a layer again.

## 1.4.5

### Patch Changes

- b3cd99d: The CI workflow is now named `ci.yml`, as in the six sibling repositories.

  It was the last name outside the framework's convention: `quality-gates.yml` with a `quality:gates` job, where
  all the others use `ci.yml` with a `Verify` job. Renaming the job renames the status check that
  branch protection requires, so the protection of `main` and `develop` was updated in the same step.
  Without that, every open PR would wait for a check that would never report again.

## 1.4.4

### Patch Changes

- e134f3f: The version PR no longer starts out failing its own formatting gate.

  `changeset version` rewrites `packages/ui/package.json` with its own formatting, which expands
  `sideEffects` over three lines where Biome wants one. Since `format:check` is the first step of
  `quality:gates`, every "Version Packages" PR failed there before exercising anything else,
  not because of a defect in the package, but because the formatter disagreed with whoever wrote the file.

  `version-packages` now runs the formatter on the manifest it just rewrote.

## 1.4.3

### Patch Changes

- a0d360c: The release writes its own tag again.

  1.4.2 was published to npm correctly, but arrived there with no git tag and no GitHub release: the
  same symptom getloopscale/loopzero-ui#46 describes, from a new cause. `changesets/action`
  finds out what was published by reading the output of `changeset publish`, and `@changesets/cli@3.x`
  changed that format: the action concluded nothing had been published, did not push the tags, did not
  create the release, and still finished successfully.

  The dependency now follows the `^2.31.0` the five sibling repositories use, which is the pairing
  the action knows how to read. The `v1.4.2` tag and the matching release were created by hand; from
  here on the cycle closes on its own.

## 1.4.2

### Patch Changes

- 0e5ae7c: Releases are cut by Changesets, so a published version is tagged and attested again.

  Nothing about the package's API changes. What changes is how it reaches npm: the version was
  previously typed into the manifest by hand and published by a `v*` tag, which put the version
  number, the git tag and the artifact in three different hands. They drifted — npm served 1.4.0
  and 1.4.1 while git's newest tag was v1.3.2, so two releases exist with no tag, no GitHub
  release and no provenance attestation (getloopscale/loopzero-ui#46).

  The version is now derived from the changesets merged into it, and the same merge tags the
  commit and publishes over OIDC trusted publishing. A consumer can verify that a tarball came
  from this source at this commit rather than from whoever held a credential.

## [Unreleased]

### Added

- `Markdown` and `MarkdownProps`: a neutral, sanitized GFM markdown component for untrusted text, with an `allowedProtocols` list that sets which URL schemes survive on `href` and `src` (relative URLs and `#` anchors are always kept). `ChatMessageResponse` now renders it, with the same props and output (getloopscale/loopzero-ui#185)

### Fixed

- `SlideDeck` no longer drops a key pressed just as a Markdown deck finishes parsing. The deck learned its slide count and moved to its starting slide in an effect after the slides rendered, so a Next pressed in between ran against zero slides or was undone by the jump to the start. Both now happen in the same update as the slides (getloopscale/loopzero-ui#44)
- The default tool registry (behind `ChatMessage`) parses the string results of `shell_exec`, `git_diff`, `read_file`, `list_dir` and `apply_patch` with the sdk-tools adapters, so they render as terminal lines with `exit N`, a `DiffViewer`, a `CodeBlock` and a `DataTable` instead of raw JSON. `defaultClassifyTool` matches exact tool names first and hints only on word boundaries, so `thread_summary` and `execute_sql` are no longer treated as code or terminal (getloopscale/loopzero-ui#188)
- `useAgentStream` starts from an empty state when its source changes instead of appending to the previous stream, and accepts a factory `() => AsyncIterable` so each mount opens its own iterator and survives React StrictMode's double mount (getloopscale/loopzero-ui#187)
- `parseUnifiedDiffToHunks` (behind `DiffViewer`) reads the `@@ -a,b +c,d @@` offsets for line numbers, renders git header lines (`diff --git`, `index`, ...) as `meta` instead of code, and ignores the trailing newline and `\ No newline at end of file` (getloopscale/loopzero-ui#189)
- `ContextWindowBar` renders an unknown state (no percentage, neutral tone, no `aria-valuenow`) when `total` is 0 or not finite, instead of 100% in the danger colour or `NaN%` (getloopscale/loopzero-ui#190)
- `AgentComposer` opens the command menu only for a `/` at the start of the first line, and only until the first whitespace, and no longer swallows Enter when the open menu has no matching item. A message containing a path such as `/tmp/out` can be sent with Enter, and `run /c` is no longer rewritten to `run /clear `. `@` and `#` mentions still work mid-sentence.
- `agentStreamReducer` (behind `useAgentStream`) now handles the SDK's `"text-delta"` event, so text streams live instead of appearing when the turn ends; `"text_delta"` stays as a legacy alias and `"thinking-delta"` is ignored. After `done` or `error`, tools still `running` become `failed` and later events are ignored (getloopscale/loopzero-ui#186)

### Changed

- The packages in this repository are published without an npm scope as `loopzero-<name>`, following the framework's new name, LoopZero. Imports, `LOOPZERO_*` environment variables, the `.loopzero/` directory and exported symbols carry the new name, and nothing answers to the previous one. Update every import and script when upgrading.
- `ContextWindowBar` default `warnAt` is now 0.75 (was 0.7), matching `contextPressure` in `loopzero-agents`

### Added

- `ContextWindowBar` accepts `pressure` (`"ok" | "warn" | "critical"`, wins over the thresholds) and `estimated` (leading `~` on the used count)
- **ci:** `Promotion gate` refuses a pull request into `develop` that does not come from this repository's own `workspace`. `git-safety.md` has always said so and `validate-command.sh:245` has always blocked it — for a `git merge` typed locally, which is not how any of this repository's 45 promotions landed (getloopscale/loopzero#606)

- `space` and `motion.stagger` on `Theme`, so every token the package declares can be set through
  the API. The thirteen `--space-*` steps and `--stagger` were declared in `tokens.css` with no
  field: a consumer writing `var(--space-6)` in their own CSS had no way to move them without a
  stylesheet that outranks ours. `token-coverage.test.ts` now fails naming any token the two do not
  share, so a token added without a field is caught instead of found by whoever needed it
- `Workflow Lint`, a CI gate running actionlint and zizmor over `.github/workflows/` (#54)

### Changed

- The CI workflow is `ci.yml` with a job named `Verify (quality gates)`, matching the six sibling
  repositories in the framework. The job name is the status-check context, so the required checks
  on `main` and `develop` moved with it — renaming one without the other would leave every open
  pull request waiting on a check that never reports (#66)
- The repository is a pnpm workspace and the package now lives at `packages/ui/`, matching the
  seven other publishable repositories in the framework. Nothing about the published package
  changes: every subpath export is relative to the package, so they survive the move untouched —
  verified against a real `npm pack` (#56)
- The pre-compiled CSS build resolves Tailwind v4 through Node's module algorithm instead of a
  literal path into pnpm's store. The old path pinned both a version and a store location, and
  broke as soon as the store moved (#56)
- **Breaking:** the minimum supported Node is 22.12.0, was 20. Node 20 reached end of life, and
  the workflows already disagreed with each other — two ran 20, two ran 22 (#54)
- The Ladle catalog deploys through `cloudflare/wrangler-action`. The previous action was
  archived by Cloudflare with a notice pointing at this replacement (#54)

### Fixed

- The barrel-primitives contract gate stopped failing for a reason other than the one it
  measures. It loaded the built barrel inside each test case, under a timeout sized for unit
  tests, and timed out four times on the busiest branch while passing everywhere else — reporting
  "Test timed out", which reads as infrastructure and invites a re-run. The import now happens
  once, with a budget proportionate to loading a compiled component library (#124)
- `loopzero-ui` can publish again. The package had no npm trusted-publisher connection, so the
  publish answered `E404 Not Found - PUT` — npm returns 404 rather than 403 for an unauthorised
  publish to a scoped package, so the error never said what was wrong. Published versions will
  now carry a provenance attestation (#54)

### Security

- The registry deploy no longer grants `pages: write` and `id-token: write` to the build job,
  which runs project code and third-party dependencies. They sit on the deploy job alone (#54)
- The job that publishes to npm restores no dependency cache; a cache entry written by a
  pull-request run was restorable there (#54)
- Every GitHub Action is pinned to a commit SHA rather than a movable tag (#54)

### Added

- **The published CSS now sizes `@getloopscale/ui` controls on any peer version within the declared range.** The selectors Tailwind emits each match one arbitrary value, so when the icon Button default changed from `2.25rem` (0.22.0) to `2rem` (0.35.1) the selector stopped matching and the button rendered **with no width or height**. Both versions are within the `>=0.22.0 <1` we publish. `components.css` now carries an attribute-selector safety net (`[class*="w-[var(--loopscale-control-h"]`) that matches regardless of the fallback, emitted **before** Tailwind's output and with the same specificity, so the exact rule wins by source order when it exists. Verified in a browser against the real CSS: the scanned version is 36px from the exact rule, 0.35.1 and a future version are sized by the net instead of `auto`. The cost, stated: on a version we did not scan, the control gets our default, not its own. Nobody defines `--loopscale-control-h`, so the fallback in the class name **is** the default and no CSS can read it back. Roughly right is better than unstyled, and the build gate still fails loudly when the resolved peer is not covered. (getloopscale/loopzero-ui#50)

- **The build refuses to publish a `components.css` that does not cover the peer it was generated against.** `@getloopscale/ui` ships no CSS at all (neither in 0.22.0 nor in 0.35.1), so we precompile its utilities by scanning its dist in OUR build, and the emitted selectors carry that version's class literals. Those literals embed a default value: between 0.22.0 and 0.35.1 the icon Button went from `w-[var(--loopscale-control-h,2.25rem)]` to `2rem`, and an arbitrary-value selector matches exactly, so the button loses width and height. Both versions are within the peer range we publish. The build now fails listing the uncovered classes, instead of emitting CSS that does not apply. It does not solve the coupling (getloopscale/loopzero-ui#50 has the options); it stops it from reaching the consumer silently.

- **A gate that refuses to publish a version the registry already serves.** `cycle-release` derives the next version from `git describe --tags` and stops if the _tag_ already exists, a guard aimed at the wrong axis. Measured on 2026-08-21: the newest git tag was `v1.3.2` while npm already served 1.4.0 and 1.4.1, published outside CI and never tagged; the next cut would have computed `v1.4.0`, found no tag to trip on, and produced a tag and a release describing content that is actually 1.5.0. `check:release-version` runs in `prepublishOnly`, queries the registry, refuses the candidate version if it is already published and reports the git↔npm drift. Run against the current state it found **14** published versions without a tag, not two. It also refuses when the registry is unreachable: "could not check" is not "checked and clean". (getloopscale/loopzero-ui#46)

- **`CODE_OF_CONDUCT.md`, `.editorconfig`, `.ls-lint.yml` and `assets/banner.svg`,** aligning the set of documents and tooling with `loopzero-sdk`. The Code of Conduct is the SDK's, unchanged: it already applies to all of `loopzero-*` and mentioned nothing specific to that package. `.ls-lint.yml` locks the file naming convention, which 538 of 538 files already followed with nothing enforcing it; now a regression fails instead of being found in a review. The banner was written for this package from the Violet Forge theme tokens, not copied (the SDK's is branded "LoopZero SDK"), and the README references it by absolute URL, because npmjs.com does not resolve relative image paths and this README is the published package's.

- **A new gate checks that every `.ls-lint.yml` rule points at a directory that exists.** `ls-lint` exits 0 when a rule matches nothing: it walks the tree, finds no one and reports success. A folder rename would retire the naming gate silently, with a green check as the only signal.

- **`<ThemeScript>` now accepts `respectSystemMode` and `nonce`.** The first mirrors the `ThemeProvider` prop of the same name, so that turning off the system signal in one turns it off in both. Without it, the script and the provider resolved the mode by different rules. The second stamps the `nonce` on the inline `<script>`: a nonce-based `script-src` blocks unstamped inline scripts, and this one is useless if it does not run before the first paint. (getloopscale/loopzero-ui#42)

### Changed

- **The suite no longer claims every core on the machine.** `vitest.config.ts` did not limit workers, so the default applied: `os.availableParallelism()`, which on a 12-thread machine is **12 forks**, each starting a full `happy-dom`. A `pnpm test` alone already took every core, and since `quality:gates` is a serial chain of 25 gates, a second pool showing up (a `vitest list --json` left behind by a dead runner) was enough to put **24 forks competing for 12 cores**. Measured on 2026-08-21: load average 33.89 and 69% CPU pressure, with the desktop unusable. The ceiling now leaves 4 cores free (`Math.max(2, cpus().length - 4)`), and **costs no wall-clock time**: the full suite runs in 73.96s against 74.36s with 12 forks, with load dropping from 20+ to 7.3. The formula, not the measured 4: the 4 held for the machine where it was measured, and pinning one host's count in a repo that also runs on CI runners of every size is how a ceiling becomes a bottleneck. On this 12-thread machine the formula resolves to 8, and the 4-vs-12 comparison showed the gain in that range was already noise. The parallelism gain no longer existed because the machine saturates first: the 60-100x per test recorded in the `testTimeout` comment was measured under exactly this collapse, not under normal contention, which changes the reading of getloopscale/loopzero-ui#51. The option is declared at the `test` level, not in `poolOptions`: vitest 4 removed `poolOptions`, and the old spelling is accepted and ignored. It emits a `DEPRECATED` and keeps opening 12 forks. (getloopscale/loopzero-ui#51)

- **Two tests no longer defeat the timeout ceiling that exists precisely for them.** `vitest.config.ts` sets `testTimeout: 20000` with the written justification that "a cold dynamic import of a heavy barrel can exceed vitest's 5s default under suite contention". The Mermaid test carried its own 10s budget and a 5s `waitFor`, and a `<Slide>` test a 3s `waitFor`, all **below** that ceiling, so the global decision never applied to them and both failed on a loaded machine. The local overrides were removed; the ceiling was not raised. The "5078ms" measurement recorded in the config was also out of date by an order of magnitude: re-measured, the same family reaches 47750ms, which is a performance problem and not a timeout one, and is recorded as such. (getloopscale/loopzero-ui#51)

- **The release workflow now explains its own failure.** All ten of its runs have failed the same way, with an error that does not say why: `npm error 404 Not Found - PUT`, after provenance was generated. npm answers 404 instead of 403 for an unauthorized publish to a scoped package, so as not to reveal whether it exists. So "not in this registry" reads as a nonexistent package when it means a token without permission. The step now prints that diagnosis on failure, with a pointer to the trusted publisher configuration, instead of leaving whoever debugs it to re-derive it from a year of logs. The root cause is still outside this repository. (getloopscale/loopzero-ui#46)

- **Text on `accent` in the default theme changed from white to near-black, to meet WCAG AA.** The `violet-forge` burnt sienna sits at L=0.621, where white reaches only 3.83:1, below the 4.5:1 WCAG requires for normal text, and a button label is normal text. **The brand color did not change**; what is legible on it did: `accent-foreground` is now the theme's own `foreground`, measuring 5.16:1 against the same accent in both modes. `falcon-red` keeps white, where its darker accent measures 9.14:1 and black would measure 2.30:1, which is why the choice is derived per theme, not fixed globally. The `accent` pair joined the gate's AA floor along with the other three. To revert, set `accent-foreground` back to `oklch(1 0 0)` in `src/themes/violet-forge.ts`, and the gate starts failing. (getloopscale/loopzero-ui#47)

- **The visual regression suite now tests the real themes.** It compared screenshots against `tests/visual/theme-fixtures.ts`, a file with the header "Auto-generated theme fixtures" that **nothing generated**. It was frozen on 03/07 with ten themes, while the package has had eleven since `falcon-red`. That theme was never in the visual matrix, and any theme token change produced no signal at all. The specs now import `builtinThemes` from source; the fixture was removed instead of getting a generator. `falcon-red` came in with 10 new snapshots.

- **`dist/components.css` no longer carries classes no component uses.** The file is generated by scanning the code with Tailwind, and the entry's comment claimed it scanned only the library tree. But `@import "tailwindcss"` keeps automatic source detection from the project root, so any class-like string in `scripts/`, `tests/`, `.ladle/` or in a comment became a rule in the published CSS. Proven with a probe: a class written in a `scripts/` file showed up in `dist/components.css`. With `source(none)` only the declared `@source` entries count, and the file dropped from 96,232 to 88,726 bytes (−7.8%), removing 59 rules. The 105 visual tests and the 25 dogfood assertions confirm none of them was used by a component. (getloopscale/loopzero-ui#50)

- **Button label contrast is now guaranteed at AA in our own themes, and the exception for the mirror themes is declared.** `violet-forge` and `falcon-red` are now checked against 4.5:1 (the WCAG limit for normal text, which is what a button label is) on the `primary`, `secondary` and `destructive` pairs; the `quality:contrast` gate now runs in both gate chains, which did not happen before. The seven RFC 0007 themes exist to reproduce another product's palette, and five of them fall below 4.5:1 on `primary` (anthropic-style dark 3.03; openai-style light 3.22; github-dark dark 3.44; vercel-mono dark 3.61; linear-glass dark 3.70). Raising their floor would mean no longer reproducing what they exist to reproduce, so they stay at 3:1, now with the list and the measurements written in code. **Anyone choosing one of these themes should know the button label does not meet AA for normal text.** One of our own pairs also falls short and is recorded as open: `accent-foreground` on `accent` measures 3.83:1 in `violet-forge` in both modes (getloopscale/loopzero-ui#47). (getloopscale/loopzero-ui#26)

### Fixed

- **The release could never publish because the job's npm was too old to do OIDC.** All ten workflow runs failed with `E404 Not Found - PUT`, and the error does not say why: npm answers 404 instead of 403 for an unauthorized publish to a scoped package, on purpose, so as not to reveal that it exists. OIDC trusted publishing arrived in **npm 11.5.1**, and Node 22 ships **10.9.7**, which has no OIDC code at all. Measured by unpacking the tarballs and searching for `ACTIONS_ID_TOKEN_REQUEST_URL`: 10.9.7 → 0 files, 11.5.1 → 2. Without it the CLI publishes unauthenticated. The job now upgrades npm before publishing, and the failure message says to check the CLI version before the binding. `loopzero-plugins` publishes with pure OIDC, no token, and its packages have `attestations`: the binding always worked in this org; this line was what was missing. (getloopscale/loopzero-ui#46)

- **`SECURITY.md` now states that no published version has a provenance attestation.** Anyone checking today finds `signatures` (which the registry adds automatically to every package and which is not provenance) and no `attestations` key, on every version. The document now explains the cause and says what cannot be fixed: the attestation is tied to the hash of an immutable tarball, so no already-published version will get one. To verify the origin of a build today, verify the tag and the tree it points to.

- **The package did not compile under React 19, even though `peerDependencies` already declared `>=18.2.0 <20`.** React 19's `@types/react` removed the global `JSX` namespace, and 13 files used `JSX.Element` without importing the type: 21 compile errors for any consumer on React 19. On top of that, `ChannelCardProps` redeclared `onToggle`, colliding with the `ToggleEventHandler` React 19 added to `HTMLAttributes`, and the `components` map passed to `hast-util-to-jsx-runtime` had its value union narrowed. The 13 files now import `JSX` from `react` (the pattern four files in the repo already used, valid in both majors), `ChannelCardProps` now omits the inherited `onToggle`, and the cast at the `toJsxRuntime` boundary is documented (the public type cannot reference an optional peer). `tsc --noEmit` on a consistent React 19 tree goes from 24 errors to 0, and React 18 stays at 0. (getloopscale/loopzero-ui#45)

- **The v1 migration codemod rewrote nothing in projects without semicolons, ignored type imports, and reported success regardless.** The regex required `;` at the end of the import, so in a project with Prettier `semi: false` (the `loopzero-plugins` configuration) it matched nothing; and `import type { ButtonProps }` never matched `import\s+\{`, even though half of the `MOVED` set is type names. Worse: the printed count was `process.argv.length - 2`, the number of paths passed, not of files changed. Run over 192 files it printed `codemod applied to 192 file(s)` and `git diff` came back empty. The `;` is now optional, `import type` now matches, the file's quote and semicolon style is preserved instead of overwritten, only files actually changed are rewritten (it no longer churns the mtime of untouched ones), and the report is now `changed N of M file(s) inspected` with the list of what changed, plus an explicit hint when nothing matches. (getloopscale/loopzero-ui#41)

- **Importing `loopzero-ui/tokens.css` before `tailwindcss` inverted the layer order and the preflight then beat every utility.** CSS Cascade 5 fixes a layer's position at its first appearance, and `tokens.css` opened an `@layer utilities` block without declaring the order first. In an entrypoint that imports the tokens first (the natural order to write it), `utilities` was registered before `theme`, `base` and `components`, so the preflight (`*, ::before, ::after { padding: 0; border: 0 }`) beat every padding, margin and border: `.px-6` existed in the CSSOM and never applied. The symptom was hard to locate because colors kept working: the page rendered "bare", not obviously broken. The three distributed files that open a layer (`tokens.css`, `styles.css`, `styles-v3-legacy.css`) now declare `@layer theme, base, components, utilities;` as their first rule, which makes them independent of import order. Verified that Tailwind 3.4.19 accepts the statement, so the legacy v3 path does not break. (getloopscale/loopzero-ui#20)

- **The gates regenerated the registry and validated their own output, so drift against `src/` was invisible.** `pnpm quality:gates` ran `registry:build && registry:validate`: CI overwrote the artifacts in its workspace and checked what it had just written, never comparing with what is committed. That is how `registry/r/theme-script.json` spent four days shipping the version from before the FOUC fix. `build-registry.ts` gained `--check`, which builds in memory, writes nothing, compares byte for byte with the disk and fails listing the stale artifacts. Both gates now use it. It also fails when it inspects zero items, so a discovery bug does not pass as a clean check.

- **`quality:structure` said "passed" after leaving two gates unrun.** Both depend on `dist/`, which is gitignored, and `quality:gates:fast` does not build, so on a clean checkout the `"use client"` gate inspected 0 of 86 components and subpath resolution inspected 0 of 105, both returning silently. The script now declares what did not run and with what count, and the final line no longer says "passed" without qualification. Skipping is the right result on the fast track; what must not happen is passing as verification. (The `warnings` array, declared and never populated, became that record instead of staying dead.)

- **Biome never looked at `tests/`, the root configs, or `codemod/`.** `lint:ci` was `biome ci src scripts .ladle` and `format:check` covered a different set: 591 files in one, 597 in the other, and 25 test files in neither. Both gates passed green over a scope nobody had declared. The scope is now the whole repository (`biome ci .`), with `.gitignore` honored by Biome itself and `registry/` plus `component-inventory.json` excluded as generated. Both gates now inspect the same 618 files. The 7 diagnostics that showed up in the newly covered files were fixed, not suppressed; the only exemption is `noConsole` in `codemod/**/*.mjs`, which already applied to `scripts/**/*.mjs`: console output is those scripts' interface.

- **The README published four different numbers for two facts, in a section titled "Honest claims only".** `99 components` in the prose (three places) against the generated badge of 103; `1,131 tests passing` in Status against the badge's 1177 against 1486 real; and `171 vitest-axe checks` in two places against 178 measured. `validateCountConsistency` saw none of this: it compares the badge with the catalog tables, and `sync:readme` writes both, so the gate checks the generated output against itself and passes while the prose next to it says something else. The prose was fixed, the axe check count was replaced with a structural statement (the gate requires a floor of 30 interactive primitives; the sweep's exact number is generated by nothing and so went stale), and a new gate, `validateReadmeProseCounts`, fails when any number in the prose contradicts the generated one.

- **The README test badge published 1177 when the suite has 1486.** The `sync:readme` counter scanned only `src/` with an `it(`/`test(` regex, and its comment claimed it matched the real result "within ±1". Measured, it was off by 285 (19%). Two independent causes: it scanned one of the three roots `vitest.config.ts` includes (`scripts/` and `tests/` were left out), and `it.each([...])` registers one test per table row, which a regex counts only once. The second is not solved by widening the glob, so the number now comes from vitest itself via `vitest list --json`, which enumerates without running. The counter now fails loudly if the binary does not exist or the enumeration comes back empty, instead of publishing zero.

- **`SECURITY.md` stated three false things about its own repository.** It said the package was "pre-1.0 (currently `0.0.0`)" when the published version is 1.4.1, and the supported versions matrix listed only `0.x`; the reporting link pointed to `github.com/getloopscale/loopzero-ui`, an org and repo that are not ours, so anyone trying to open a private advisory landed nowhere; and it claimed no component uses `dangerouslySetInnerHTML` outside `<ThemeScript>`, when there are four more in production (KaTeX, Shiki and Mermaid in two places). The description of the `<ThemeScript>` escape was also unreadable: it said it escaped `<` to `<`, when what the code does is rewrite it to `\u003c`. The policy now describes what the code does, with the structure of the `loopzero-sdk` `SECURITY.md` (what to include, what to expect, coordinated disclosure) and says explicitly that `safeHref()` is not public API, so nobody goes looking for it.

- **The root barrel exports again the seven generic primitives that `loopzero-*` packages import.** `Alert`, `Button`, `CodeBlock`, `CopyButton`, `DropdownMenu`, `FormField` and `Tooltip` left the barrel in 1.0.0 and nothing noticed: `validate-exports.mjs` checks the exports _map_ (does the subpath resolve? does it import at runtime?) and never which _symbols_ the barrel carries, so five releases shipped without `Button`. `loopzero-plugin-canvas` and `loopzero-plugin-forms` were published broken: 10 × TS2305 in typecheck, a DTS error in the build and 4 red suites. The seven come from `@getloopscale/ui`, which is already a required peer dependency (`>=0.22.0 <1`) and is already imported in production by more than twenty components, so nothing new is bundled. (getloopscale/loopzero-ui#40)
- **The shadcn registry artifacts reflect the source code again.** `registry/r/theme-provider.json` and `registry/r/theme-script.json` were stuck at the version from before the `<ThemeScript>` FOUC fix, so anyone copying the component via `npx shadcn add` got the implementation that painted the page twice on the first visit. No gate detects this drift: CI runs `registry:build` and validates what it just generated, never comparing with what is committed. (getloopscale/loopzero-ui#42)

- **`<ThemeScript>` caused FOUC on the first visit, the opposite of what it exists to do.** The script applied `defaultMode` when nothing was persisted, while `ThemeProvider`, with `respectSystemMode` on by default, aligns with the system's `prefers-color-scheme` on mount. With the `"dark"` default and a system in light mode, the page painted dark and repainted light at hydration, on every first visit, which is exactly when nothing is persisted. ADR-0009 and the documentation already described the correct behavior ("reads `matchMedia` plus `localStorage`"); it was the implementation that never read `matchMedia`. The script now resolves the mode with the same three branches as the provider, in the same order, including the case without `matchMedia`, and now validates the values read from storage instead of trusting them. `theme-boot-agreement.test.tsx` runs the real script against the DOM and compares it with what the real provider settles on, across the full matrix (persisted or not × light or dark system). The two implementations cannot share code, so the test is what keeps them in agreement. (getloopscale/loopzero-ui#42)

## [1.4.1] - 2026-08-17

### Fixed

- **`falconRed` was not exported from the package root.** The theme went into `builtinThemes` and the `themes/` barrel, but was left out of `src/index.ts`, so `import { falconRed } from "loopzero-ui"` (the documented form) did not compile in 1.4.0. `barrel-exports.test.ts` now requires every named theme to reach the root, which is where the omission slipped through. (brand-theme-2026-08)

## [1.4.0] - 2026-08-17

### Added

- `falcon-red` theme: the LoopZero brand identity as a first-class theme, exported as `falconRed` and included in `builtinThemes` (now 11). The light-mode `primary` is the measured color of the logo's falcon, `#DE2329` → `oklch(0.579 0.218 26.4)`, used unmodified; the same color the SDK README badges already carried. Three decisions are recorded in the file itself because they are trade-offs, not preferences: (1) the dark-mode `primary` lightens to `oklch(0.62 …)` and gets charcoal ink, since the two constraints (red legible on the dark background and white text legible on that red) do not intersect, and `0.62` is the smallest lightening that satisfies the first; (2) `destructive` is crimson at 8° of hue, because with a red brand "confirm" and "delete forever" cannot render the same. The separation is by hue, not luminance, so color alone is not enough and the destructive action still requires a verb and an icon (WCAG 1.4.1); (3) `accent` is a wine from the same family instead of a complementary color, which would collide with `info` (blue) or `warning` (amber), already taken. `violet-forge` stays first in the list and therefore stays the default: promoting the brand to default is a product decision, with a visual regression blast radius on every consumer, not a side effect of adding a theme. (brand-theme-2026-08)

- Two-layer secret scanning: a `pre-commit` hook that scans the staged content with TruffleHog and refuses the commit, and `.github/workflows/secret-scan.yml`, which rescans the pushed range in CI. The hook is what keeps the credential out of history; the workflow is what `git commit --no-verify` cannot skip. Confirmed false positives are silenced line by line with a `trufflehog:ignore` comment, never by excluding the path. Excluding the path would also hide a real secret added later to that same fixture. (secret-scanning-2026-08)

- `wiki/` wiki: Open Knowledge Format v0.2 bundle with 56 concepts in 9 sections (architecture, design system, quality gates, decisions, RFCs, engines, migrations, registry, history). Conformant under `okf-validate --strict`: zero broken links, zero orphans. Each concept cites its origin via `sources[].resource` in the format `archive:94d9b11:<caminho>`. (docs-reorg-2026-08)
- `repository`, `homepage` and `bugs` fields in `package.json`. Without `repository` the release workflow's `npm publish --provenance` could never succeed; the last four Release runs failed because of it. (tooling-restore-2026-08)
- `tests/support/dist-gate.ts` and the `LOOPZERO_REQUIRE_DIST` variable: the publish gate fails loudly when `dist/` is missing, instead of passing without asserting anything. (tooling-restore-2026-08)

### Changed

- **The repository moved to the official `getloopscale` organization, and the shadcn registry now serves at `https://getloopscale.github.io/loopzero-ui/r/*.json`.** Git clones keep working through GitHub's permanent redirect, but **GitHub Pages does not redirect across organizations**: the 239 descriptor URLs that pointed to `getloopscale.github.io` would stop resolving. `REGISTRY_BASE_URL` in `scripts/build-registry.ts`, the package `homepage` and every descriptor were repointed. Anyone who already installed components is not affected (shadcn copies the code into the project); anyone installing from an old URL needs the new one. (getloopscale/loopzero#316)

  The `registryDependencies` that point to `getloopscale.github.io/getloopscale-ui/r/*` were **kept on purpose**: they are the primitives that live in the `getloopscale-ui` repository, which is not part of this migration and still resolves.

- **The Apache-2.0 license text was replaced with the official one.** The text shipped until now had paragraph 4(d) truncated, omitting "reasonable and customary use" from the NOTICE clause. A modified body under the SPDX identifier `Apache-2.0` is, in practice, a custom license. The `NOTICE` (which credits Vercel for the structural shell adapted from `ai-elements`) did not change. (getloopscale/loopzero#316)

- `scripts/validate-contrast.ts` counts the audited themes from the report itself instead of announcing a fixed "10 themes". The summary line is the only thing the reader has to judge the gate's coverage, and it started lying the moment an 11th theme came in. (brand-theme-2026-08)
- Quality gates now read the wiki instead of `docs/`: `validateArchitectureCensus` → `wiki/registry/component-census.md`, `validateDocsTypography` → `wiki/design-system/typography.md`, existence check → `wiki/quality-gates/index.md`. `pnpm sync:readme` writes the census to `wiki/registry/component-census.md`. (docs-reorg-2026-08)
- `README.md`, `CONTRIBUTING.md` and `llms.txt` repoint to the wiki paths. (docs-reorg-2026-08)
- `pnpm test:contract` now covers `tests/contract`, `tests/rsc-smoke` and `tests/types` (previously only the first) and joins `pnpm quality:gates` after the build. The 15 asserts that protect the plugin format, the `use client` directive in dist and per-subpath `.d.ts` resolution ran nowhere: `pnpm test` runs before the build and the three suites skipped themselves. (tooling-restore-2026-08)
- `llms.txt` corrected to match what is published: version `1.3.2` (was `0.12.0-next.0`), repository and registry URLs under `loopzero-ui` (were `loopzero-ui`), census of 103 components (was 121) and 105 subpath exports (were 134). The duplicated name catalog gives way to a pointer to the generated census, which cannot diverge. The install example now cites a component that exists in the registry. (tooling-restore-2026-08)
- The published registry landing page derives the item count from `index.json` itself and fails the deploy if the advertised install example is not in the catalog. It used to advertise 114 items against 100 real ones and offered `button.json`, which left the registry in v1.0.0. (tooling-restore-2026-08)
- Wiki provenance citations change from `git:<sha>:<caminho>` to `archive:<sha>:<caminho>` in the 84 entries of 58 concepts. The `git:` prefix promised a `git show` that no longer works. (history-rewrite-2026-08)
- The "Internal exploration archive: `referencia/`" section of `CONTRIBUTING.md` gives way to **"Design influences"**. The old one publicly documented, in detail, a directory that is `.gitignore`d and was never in the repository, including an invitation to contribute to it and an internal discussion about the folder name being in pt-BR. The new one credits the design influences (Vercel, Linear, Tremor, Radix Themes) directly and says local read-only clones stay outside the repository. `.gitignore` no longer names external repositories in its comment. (image-audit-2026-08)
- `CONTRIBUTING.md`: the TL;DR said "branch off `main`", contradicting the project's actual flow (`workspace → develop → main`, no feature branches), and the release section claimed the lib is pre-1.0 at `0.0.0` under the `next` dist-tag when it is at `1.3.2` on `latest`. Both fixed, and a "Branch topology" section now records the invariant: three permanent branches, always on the same commit, promotions merged with rebase. A merge commit leaves the source branch one commit behind and the drift accumulates with each promotion. (image-audit-2026-08)
- `SECURITY.md`: the out-of-scope list cited `referencia/` and `playground/`, which no longer exist. It now cites the fixtures under `tests/`, the stories and the demo screens, making explicit that their data is fictional placeholder. (image-audit-2026-08)
- **Corrective note for entries already published in this file.** The entries for versions 0.x and 1.0.x cite paths that no longer exist: `docs/**`, `.claude/knowledge-base/**`, `CLAUDE.md`, `ROADMAP.md`, `DESIGN.md`. They were not edited, on principle: a released version entry is a historical record. Where to find the content today: decisions and ADRs in `wiki/decisions/`, RFCs in `wiki/rfcs/`, the design system in `wiki/design-system/`, quality gates in `wiki/quality-gates/` and migration guides in `wiki/migrations/`, including the `v1-getloopscale-ui-split.md` that the 1.0.0 entry says to read. Plans, edge-case reviews and baselines did not migrate and exist only in the offline bundle described in `wiki/log.md`. (docs-reorg-2026-08)
- The `codemod/split-getloopscale.mjs` codemod, which the 1.0.0 entry says to run for the v0 → v1 migration, is still in the published tarball. (tooling-restore-2026-08)
- Git history rewritten: already-deleted paths were purged from every tree, 68 commits that existed only to remove them were pruned, AI attribution trailers and subjects generated from branch names were removed, and `main`, `develop` and `workspace` were recreated from the rewritten line. **Consequence for consumers:** the `gitHead` of the 22 versions published to npm, the 13 tags and the SHAs cited in GitHub releases point to commits that no longer exist. The pre-rewrite history was preserved in an offline bundle; `wiki/log.md` records what this means for the wiki's provenance. (history-rewrite-2026-08)

### Removed

- `docs/` and `.claude/knowledge-base/` folders: the normative knowledge moved to `wiki/`. The already-executed process artifacts (plans, edge-case reviews, baselines, announcements) did **not** stay in git history: the 2026-08-17 rewrite purged them. They survive only in the offline bundle described in `wiki/log.md`. (docs-reorg-2026-08)
- `ts-morph` and `loopzero-sdk` devDependencies: no file in the project imports them. `loopzero-sdk` was never a runtime import: `src/hooks/use-agent-stream/types.ts` mirrors the SDK surface structurally, by design decision. (tooling-restore-2026-08)
- npm scripts `playground`, `playground:build`, `playground:preview`, `playground:builder` and `dogfood:v4-real-build`: the files they ran no longer exist. (tooling-restore-2026-08)
- One-off tooling that has served its purpose: applied `data-slot`/`data-variant` codemods, the completed theme migration to OKLCH, the executed scope rename, demo anchors that depended on `examples/` and the `scripts/archive/` directory. (tooling-restore-2026-08)
- `DESIGN.md` left `package.json > files`. The normative content it carried lives in `wiki/design-system/`, and `llms.txt` no longer advertises it as part of the tarball. (tooling-restore-2026-08)

### Fixed

- **`pnpm build` works again.** The tsup `onSuccess` invoked `scripts/build-precompiled-css.ts` and `build` invoked `inject-use-client.ts` and `regen-subpath-exports.ts`, all three missing. Without them the package shipped without the precompiled utility CSS chained into `styles.css`, without the `use client` directive on the 29 client components (breaking RSC) and without the 105 subpath exports. `prepublishOnly` and the release workflow failed on the build. (tooling-restore-2026-08)
- **`pnpm format:check` is green again.** `src/styles/tokens.css` declared `oklch(0.50 0.16 296.97)` in four places where biome requires `oklch(0.5 …)`, since the v1.3.0 identity standardization. Since it is the first link of `pnpm quality:gates`, the whole chain had been dying at step 1 for a month. The `violetForge` JS theme was normalized to the same spelling, keeping JS↔CSS parity; the color did not change. (tooling-restore-2026-08)
- **115 tests are back in the suite** (1342 → 1457 in 163 files). The ten `scripts/` suites (import graph, WCAG contrast, literal color scan, OKLCH migration, CSS precompile, component classification, README sync and exports) disappeared along with the scripts. Since the files vanished instead of being marked as skip, `pnpm test` kept reporting all green. (tooling-restore-2026-08)
- `package.json` `files[]` no longer declares nonexistent paths. npm drops missing `files[]` entries without a warning and `publint --strict` does not check that field, so a successful publish would ship a tarball that contradicted the published documentation. (tooling-restore-2026-08)
- `component-inventory.json` regenerated from the filesystem. It had 52 of 128 dangling `src/components` paths and a generation date of 2026-05-29, and both the script that regenerates it and the gate that detects the divergence were missing. (tooling-restore-2026-08)
- The four CI workflows are green again. `deploy-ladle` and `deploy-registry` called nonexistent scripts and failed before publishing the Ladle catalog and the registry; `quality-gates` died on `format:check`, `lint:ci` (biome pointed at missing directories) and `quality:knip`; `release` died on the build. (tooling-restore-2026-08)
- `deploy-ladle` no longer fails for lack of credentials. The Cloudflare Pages upload step required `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, which were never configured in this repository. The workflow failed on all 16 runs it ever had, which teaches the team to ignore a red catalog. Now the story coverage gate and the catalog build report on their own, and the upload runs only when the credentials exist. (tooling-restore-2026-08)
- `.gitignore`: the `.claude` entry appeared twice with contradictory meanings (commented out in one section, bare at the end of the file and with no final newline). Consolidated into `.claude/` in the agent tooling configuration section. (tooling-restore-2026-08)

### Security

- **Personal data removed from fixtures.** The full name of a real person and their profile paths (`C:\Users\<nome>\…` and `/Users/<nome>/…`) appeared in 9 places across 7 files: the `permission-modal`, `recent-folders-list` and `folder-selector` stories, the four demo screens in `src/screens/` and `loopcode-shell.data.tsx`, where it was also used as an audit log actor. None of this goes into the npm tarball (stories and `src/screens/` are blocked by the `validateNpmTarball` gate), but it was in the public repository and would appear in the published Ladle catalog. Replaced with an explicitly fictional persona (`Jane Doe` / `jane.doe@getloopscale.com`). (image-audit-2026-08)
- **Absolute paths from the maintainer's machine removed.** `CONTRIBUTING.md` published the absolute path of the repo group on the maintainer's machine as a setup prerequisite; it now only requires the two repos to be siblings, without fixing the location. An already-published version entry exposed another local path inside a verification command; the statement was kept and only the path was redacted. (image-audit-2026-08)
- Secret scan of the full history with `gitleaks` (200 commits): **zero findings**. The credentials in demo fixtures are obvious placeholders (`sk_test_redacted_demo_placeholder` and sample passwords in nonexistent `getloopscale.com` URLs). (image-audit-2026-08)
- `.claude/settings.json`, which declared `defaultMode: "bypassPermissions"` with `Bash(*)`, `Edit`, `Write`, `Agent` and `Task` allowed, is no longer on any branch or in any tree of the history. **The file is still reachable:** GitHub's `refs/pull/*` refs are immutable and still serve the pre-rewrite history. Treat that permission profile as exposed: the removal closes the clone path, not the PR refs path. (history-rewrite-2026-08)

## [1.3.2] - 2026-07-17

### Fixed

- **`violetForge` JS theme out of sync with `tokens.css`.** The `themes/violet-forge.ts` object (consumed via `LoopZeroUIProvider`) still carried old values that `tokens.css` (CSS) had already standardized: `primary`/`ring` on the old hue `oklch(0.628 0.225 296)` (#A855F7) and `dark.popover` at `oklch(0.204)`. Synced to `primary`/`ring` = **`oklch(0.50 0.16 296.97)`** (#6F49B1, hue 296.97) and `dark.popover` = **`oklch(0.182)`** (card tone). Consumers using `violetForge` without a primary override now get the standardized identity. The full JS↔CSS diff is now zero. (#brand-standardization)

## [1.3.1] - 2026-07-17

### Changed

- **`violet-forge` theme: visible input border.** Dark mode `--input` changes from `oklch(0.227 0 0)` to **`oklch(0.34 0 0)`** (#3a3a3a). The old value sat only 0.045 lightness away from `bg-card` (`oklch(0.182 0 0)`), leaving input borders nearly invisible; 0.34 gives a subtle but legible gray outline. Applied in both sources (`themes/violet-forge.ts` + `styles/tokens.css`). The other themes already had dark input ≥ 0.28 (unchanged). (#brand-standardization)

## [1.3.0] - 2026-07-17

### Changed

- **Identity: `--primary` standardized** to `oklch(0.50 0.16 296.97)` (#6F49B1, deep-anchored violet, hue 296.97), replacing the electric-violet `oklch(0.628 0.225 296)` (#A855F7). The derived ramp (ADR-0006) makes `--primary-deep` come out as **#431A7A, the brand/logo color** (variation-1). `--ring` follows. Aligns `loopzero-ui` with the LoopZero ecosystem identity standardization (dashboard, docs, blog, website). Contrast validated: white-on-primary 6.43:1 (AA), primary-on-dark 3.09:1 (graphical objects ≥3). `--primary-glow`/`-deep` are derived algorithmically, with no manual editing. (#brand-standardization)

## [1.2.1] - 2026-07-16

### Changed

- Menus/popovers now use the card's dark tone: in dark mode, `--popover` changes from `#171717` (oklch 0.204) to **`#121212` (oklch 0.182, same as `--card`)**. Every popover/dropdown (approval, model, intent, tooltip, etc.) now has the same dark tone as the `@getloopscale/ui` menus, as requested for the studio Builder. `--popover-foreground` unchanged (already equal to `--card-foreground`); menu text contrast **improves** (darker background). `pnpm quality:visual` green (105), 1457 tests. (#ui-scope-parity)

## [1.2.0] - 2026-07-16

### Added

- **Builder parity — host-app parametrization (additive, retrocompatible)**: four agent-surface components gain opt-in props so the loopzero-studio Builder can adopt them at 0-diff instead of keeping hand-rolled copies. `IntentSelector` — `IntentOption.tileClassName` overrides the per-tile icon-chip hue in `tiles` layout (default stays `bg-primary/15 text-primary`), for build-intent grids with distinct colors. `ChatComposer` — `submitIcon` + `submitLabel` override the send button's icon/accessible name (defaults stay `Send` + "Send message"), for hosts with their own send verb (e.g. an arrow + "Start build session"). `CreatedFilesCard` — `headerAggregate` shows summed `+/-` next to the title and `ctaPlacement="header"` moves the CTA inline on the title row (default stays footer), for the coding-agent edited-files card. `SessionListItem` — `status` is now optional (no dot when omitted) and `pinned` renders a pin indicator, for sidebar sessions with no run-state model. TDD (regression + new tests), all defaults unchanged; `pnpm quality:gates` green (1457 tests). (#builder-ui-migration)
- **Builder parity playground demo** (`playground/builder-parity-demo.tsx` + `builder-parity.html` + `builder-parity-main.tsx`) — a standalone reconstruction of the loopzero-studio Agent Builder built almost entirely from `loopzero-ui` public components (`AgentComposer`, `ModelEffortPicker`, `ApprovalModeSelector`, `IntentSelector` tiles, `WorkLog`, `CreatedFilesCard` edited, `CodeReviewPanel`, `SessionListItem`, `ChatMessage`), for side-by-side comparison against the studio's hand-rolled original. Runs via a dedicated Vite config + script (`pnpm playground:builder`) that scopes the dep scan to `builder-parity.html` only, so it is isolated from the pre-pivot `playground/catalog.tsx` (which still imports components moved to `@getloopscale/ui` and breaks the main playground entry). Dev-only — the `playground/` directory is excluded from the published package; no change to the shipped component surface.

## [1.1.0] - 2026-07-16

### Added

- **M3 — Code-agent Builder parity extensions (additive, no breaking change to the 82)**: `diff-viewer` now accepts a unified `diff: string` (via the new exported `parseUnifiedDiffToHunks` helper) in addition to structured `hunks`; `created-files-card` gains a `variant="edited"` ("Edited N files", SquarePen icon, per-file `+/-` from optional `additions`/`deletions`); `intent-selector` gains `layout="tiles"` (a responsive build-intent grid) alongside the default `menu`; `chat-message` already covers the Builder thread (user `contained` bubble + assistant `flat`) — demonstrated via a story, no code change (YAGNI). These complete 1:1 parity with the studio Builder so its hand-rolled UI can be replaced (Fase B). All extensions are additive with regression tests; suite 1444 green.
- **M2 — Code-agent Builder gap components (4 new primitives)**: `WorkLog` (collapsible "Worked for {duration}" + steps), `ApprovalModeSelector` (ask / auto-approve edits / read-only), `ModelEffortPicker` (single dropdown for model + reasoning effort), `CodeReviewPanel` (aggregate change counters + Commit + per-file unified diffs + All-files tree). Each is sourced 1:1 from the studio Builder's hand-rolled UI (the fidelity spec from the `loopzero-studio/builder` × `loopzero-ui` cross-validation) so the studio can adopt the library with no UX change. TDD (24 tests), Ladle stories, registry entries, `data-slot` on each, diff coloring via the canonical `success`/`destructive` tokens (ADR-0004). `pnpm quality:gates` green.
- Roadmap amended: added M2 Code-agent Builder gap components + M3 parity extensions (`/roadmap-feature code-agent-builder-parity`) — from the cross-validation `loopzero-studio/builder` × `loopzero-ui`
- Roadmap created (`ROADMAP.md` at repo root — M0 records the shipped AI-exclusive pivot) and
  amended: added M1 Voice-agent surface cluster (`/roadmap-feature voice-agent-surface`)

### Changed

- **Naming decision (documented, no code change):** `@getloopscale/ui` stays a **second npm scope** (the
  neutral/community generic layer), deliberately NOT folded into `loopzero-*` (the AI product). Recorded
  as a Locked name in `CLAUDE.md`. Rationale: the two-scope split signals neutrality; renaming a published
  package is costly churn with no consumer benefit at current adoption.
- Repo renamed `loopzero-ui` → `loopzero-ui` (aligns the repo/folder name with the npm scope
  `loopzero-ui`). The shadcn registry now serves at `https://getloopscale.github.io/loopzero-ui/r/*.json`
  (the old `.../loopzero-ui/r/` URL 404s — GitHub Pages does not redirect on rename). Registry
  descriptors, README, and CONTRIBUTING updated to the new URL. The **npm package name is
  unchanged** (`loopzero-ui`).
- `loopzero-sdk` devDependency swapped from the local `file:../loopzero-sdk/packages/sdk` path to the
  published `^2.18.1` (unblocks the GitHub Pages registry-deploy CI, which checks out a single repo).
  devDependency only (the real-LLM demo); not in the tarball. typecheck 0.

### Fixed

- **`AgentComposer` now returns focus to the textarea after a slash-command / @file / #memory pick.**
  Selecting an item with the mouse moved focus to the menu button and never handed it back, so the user
  had to click the input again before typing. The composer now refocuses the textarea and drops the caret
  at the end of the inserted token once the value is applied. Regression test:
  `agent-composer.test.tsx` "returns focus to the textarea after selecting an item via click".

## [1.0.4] - 2026-07-15

### Fixed

- `@getloopscale/ui` moved from `dependencies` (`^0.14.0`) to `peerDependencies`
  (`>=0.22.0 <1`): consumers dedupe to ONE copy of the design system
  (before: two copies in the lockfile, with Toaster/useToast in separate runtimes and
  a doubled bundle). Found by the getloopscale-ui M7 review. (#21)

## [1.0.3] - 2026-07-14

### Fixed

- **Text selection is visible again in every v4 theme.** The `::selection` rule wrapped the theme's `oklch()` tokens in `hsl(var(--primary) / 0.25)` — invalid CSS with oklch tokens, so the selection background computed to `transparent` and the selection text kept its normal color: text was still selectable/copyable, but the highlight was invisible, making it _look_ like you couldn't select anything. Fixed to use `color-mix(in oklch, var(--primary) 25%, transparent)` / the tokens directly. The same latent bug (and fix) also restored the native scrollbar thumb, the focus-visible ring, and the base `body`/`border` colors, which were likewise transparent under oklch themes.

## [1.0.2] - 2026-07-12

### Fixed

- `loopzero-ui/styles.css` chained `@import "./components.css"` at the END of the file (after `@layer base`),
  which is invalid CSS — `@import` must precede all other statements. A spec-correct PostCSS pipeline (a
  vanilla `vite` build, e.g. the `create-loopzero --surface desktop` webview) hard-errored with
  "@import must precede all other statements", breaking the desktop scaffold's stylesheet. The precompile
  now inserts the import among the leading `@import`s (right after `@import "tailwindcss"`). Layer
  precedence is unchanged (`utilities` still outranks `base` by layer order, not source order). The web
  surface was unaffected (it loads the sheet through LoopZero's own Vite CSS pipeline, not vanilla PostCSS).

## [1.0.1] - 2026-07-12

### Fixed

- Icon buttons (`<Button size="icon">`, including the Send button inside `ChatComposer`) rendered
  squished — full height but collapsed to the icon's content width — for any consumer loading the
  precompiled `loopzero-ui/styles.css`. The precompile only `@source`-scanned this repo's own `src/`,
  so `w-[var(--loopscale-control-h,2.25rem)]` — which lives ONLY in `@getloopscale/ui`'s icon Button — was never
  materialized (the `h-[…]` twin shipped because this repo's inputs use it). The precompile now also
  scans `@getloopscale/ui`'s real (realpath-resolved) dist, so every utility used by the re-exported
  `@getloopscale/ui` primitives ships in the sheet. Regression test pins the scan target contains the class
  literal (`scripts/build-precompiled-css.test.ts`).

## [1.0.0] - 2026-07-03

> **Record note (2026-07-03):** the published npm tarball `loopzero-ui@1.0.0` was cut from
> `develop` HEAD, so it also includes the items below — briefly staged under `[Unreleased]`
> but actually part of what shipped. The git tag `v1.0.0` predates these commits; `main` was
> later reconciled to match npm. Folded here so the record matches the published package.
> (`examples/*` are not in the npm tarball; the `files` field ships `dist` + `registry` only.)
>
> - **Changed:** `@getloopscale/ui` dependency swapped from `file:../getloopscale-ui` to the published
>   `^0.14.0` range (makes `loopzero-ui` installable from the registry). Validated: typecheck 0,
>   build, 1401 tests green against the published `@getloopscale/ui@0.14.0`.
> - **Fixed:** `useAgentStream` / `agentStreamReducer` now renders a tool result correctly when
>   the Harness wraps a handler's return in a shell-style `{ stdout, stderr, exitCode }` envelope
>   (previously `String(result)` rendered `[object Object]`). Covered by a new reducer test.
> - **Added (examples, not shipped in the tarball):** `examples/full-stack-demo/` (proves M0–M8
>   live against real OpenRouter, with a registered `roll_dice` Skills tool + 9-milestone
>   dashboard) and `examples/live-chat-demo/` (token-by-token streaming chat over the open stack).

### Added

- `useAgentStream` hook — the UI ↔ Harness streaming bridge (M5). Consumes an SDK
  `Run.stream()` / `subscribe()` async stream and drives the existing `<AgentStream>`:
  accumulates live `text_delta` into a streaming item, finalizes complete assistant
  turns into message items, and upserts `tool_call` lifecycle events (running →
  success/failed) by `call_id`. The mapping core is a pure, exhaustively-tested
  reducer (`agentStreamReducer`); the hook wires it into a React lifecycle with
  AbortController cleanup on unmount. loopzero-ui keeps ZERO runtime coupling to
  `loopzero-sdk` — the input is a structural `SdkStreamMessage` the SDK's real
  output satisfies; `loopzero-sdk` is a devDependency (the real-LLM demo) only.
  Reconnect/resume across a dropped connection is delegated to the SDK's
  `subscribe()` (opaque `lastEventId`); the hook renders continuously across a
  drop+resume (covered by a reconnect test). Validated end-to-end against a real
  OpenRouter LLM via `scripts/m5-real-llm-demo.ts` (live text + tool events).
- Component classification manifest (`registry/component-classification.json`)
  tagging all 136 component directories as `ai` / `generic` / `cloud-ops`, plus a
  `classify:check` quality gate (wired into the `quality:gates` CI chain) that fails
  on any unclassified or drifted component. Current split: 82 `ai` stay in
  `loopzero-ui`; 54 (47 `generic` + 7 `cloud-ops`) are earmarked for a separate
  `@getloopscale/ui` package. The AI boundary follows a scope decision covering both
  coding-agent and chat/agent surfaces; every entry was verified against component
  source, with 3 genuinely-dual components carried forward as `disputed`.
  Groundwork for the planned AI-exclusive split of `loopzero-ui`; no public API
  change yet.

### Changed

- **Repositioning (pivot M-E):** public narrative reframed to **AI-native**. Dropped the
  co-equal "cloud dashboards" categorical wedge (the generic + cloud-ops layer moved to
  `@getloopscale/ui` in M-B/M-C); README HERO, `package.json` description, `CLAUDE.md` narrative
  anchor, and `docs/` now position `loopzero-ui` for AI-agent surfaces (coding agents +
  chat) and point generic/cloud consumers to `@getloopscale/ui`. Component count corrected to
  the gate-authoritative **99** (was a stale 153); moved components no longer appear as
  `loopzero-ui` exports/examples (grep-proof: 0). Docs-only; no code change.
- **BREAKING (pivot M-C):** `loopzero-ui` is now an **AI-exclusive** component library
  and **depends on `@getloopscale/ui`**. The 54 non-AI components (generic primitives +
  cloud/PaaS composites) + the shared Violet Forge foundation moved to the new
  `@getloopscale/ui` package; `loopzero-ui` now exports only the 82 AI components. AI
  components re-point their generic-primitive imports to `@getloopscale/ui`. Migrate with the
  codemod at `codemod/split-getloopscale.mjs` — see `docs/migration/v1-getloopscale-ui-split.md`.

- The `--font-serif` token (and the `.font-serif` utility) now resolves to the
  brand font (`var(--font-body)`, Geist) instead of Tailwind's default serif
  fallback chain (`ui-serif, Georgia, Cambria, …`). Violet Forge has no separate
  serif face, so serif-flagged text now renders in the brand font consistently
  across platforms — and no longer references the Windows-only Cambria font.

### Removed

- **BREAKING:** 54 non-AI components removed from `loopzero-ui` (moved to `@getloopscale/ui`):
  the generic shadcn-like primitives (`Button`, `Card`, `Dialog`, `Input`, `Table`, …)
  and cloud/PaaS composites (`DeploymentRow`, `DomainConfig`, `RollbackUI`,
  `EnvVarEditor`, …). Import them from `@getloopscale/ui` instead. Full list + codemod in
  `docs/migration/v1-getloopscale-ui-split.md`.

### Fixed

- Added a top-level `"types"` field (`./dist/index.d.ts`) so TypeScript
  consumers on classic `moduleResolution` (`node`/`node10`) resolve the
  package's types. Previously types were exposed only through the `exports`
  map, leaving non-`bundler`/`node16` consumers without type information.

## [0.19.0] - 2026-06-24

### Added

- `DeploymentStatus` gains an `idle` state (rendered with the `default` badge
  variant, `muted` color, label "Idle"), recognized by `DeploymentRow`,
  `PreviewEnvCard`, and `ProjectCard`. (#119)

### Changed

### Deprecated

### Removed

### Fixed

- Card surfaces now declare the canonical `border-border` token explicitly
  (`Card` plus 13 primitive/composite cards) instead of relying on the bare
  `border` utility's default color, so the border renders consistently across
  the v3 preset and v4 build paths.

### Security

- Bumped `valibot` from `^0.42.1` to `^1.4.1`, clearing the HIGH-severity ReDoS
  advisory GHSA-vqpr-j7v3-hqw9 (`EMOJI_REGEX`, affected `>=0.31.0 <1.2.0`) that
  the theme schema validator transitively carried. The theme schema API surface
  (`v.pipe/object/string/optional/array/safeParse`) is unchanged across the major
  bump — `src/themes/schema.test.ts` (9 cases) passes unmodified. (V3-2)

## [0.17.0] - 2026-06-22

### Added

- `TokenUsageChart` gains `maxScale` (fix the y-axis maximum so multiple charts
  share a scale — bars exceeding it clamp to 100% while the tooltip + a11y table
  keep the true number) and `splitSeries` (render input vs output as adjacent
  grouped bars instead of stacked). Plus pure `toUsageMetrics(points)` (totals +
  peak per-period total) and `splitUsagePoints(points)` (transpose into parallel
  `labels`/`input`/`output` series) helpers, exported from
  `loopzero-ui/token-usage-chart` and the root barrel. (M5-7)
- `toAgentStreamItems({ history, live }, { classifyTool? })` — a pure, order-aware
  builder that merges completed conversation `UIMessage`s with live `AgentEvent`s
  into the `AgentStreamItem[]` that `<AgentStream>` renders: history becomes
  `message` items, live activity becomes `tool-call` items (status mapped from
  `AgentEventStatus`), history-then-live. `classifyTool` customizes each
  tool-call item per event (presentational fields only — `kind`/`id`/`status`
  stay authoritative). Ships `mapAgentEventStatus` + the now-exported
  `MessageStreamItem`/`ToolCallStreamItem` item types. (M5-6)
- `useStickToBottom` — auto-scrolls a scroll container to the bottom as content
  grows, but only while the user is pinned near the bottom (a `threshold` guard),
  so it never yanks the view away while they read history. Streamed content is
  detected with a `MutationObserver` (a scroll container's box does not resize as
  content grows inside it), with a `ResizeObserver` on top for box-size changes
  like images finishing load. Encapsulates the Radix
  `[data-radix-scroll-area-viewport]` selector: attach `scrollRef` to a
  `<ScrollArea>` and the hook resolves the real scrollable node internally.
  Ships the pure `isNearBottom` helper too. Exported from `loopzero-ui/scroll-area`
  and the root barrel. (M5-5)
- `loopzero-ui/sdk-tools-adapters` — pure converters from `loopzero-sdk-tools`
  tool results into loopzero-ui rich-primitive props: `adaptGitDiffResult`
  (parses a unified diff into `DiffViewer` hunks), `adaptReadFileResult`
  (`CodeBlock`), `adaptShellResult` (`TerminalPanel` lines), `adaptListDirResult`
  (`DataTable` rows), `adaptApplyPatchResult` (`CreatedFilesCard` files), plus the
  reusable `parseUnifiedDiff`. Each returns `null` on an error/unparseable result
  so a tool card keeps its `ToolCallPart` fallback. The adapters are pure and
  import nothing from `loopzero-sdk-tools` at runtime — consumers gain zero new
  runtime dependency; a dev-only contract test imports the real factories and
  runs their handlers to guard against result-shape drift. (M5-4)
- `AgentToolRenderer` — an overridable tool-renderer registry for the chat
  surface. A tool invocation is dispatched to a rich renderer (diff, terminal,
  code, created-files, data-table) by a classification function, falling back to
  `ToolCallPart` for anything unmapped. `<ChatMessage>` now accepts
  `toolRenderers` (shallow-merged over the default) and `classifyTool` props
  alongside the existing `partRenderers` / `dataRenderers`; `partRenderers.tool`
  still takes priority. Exposed via `loopzero-ui/agent-tool-renderer` and the
  root barrel: `AgentToolRenderer`, `defaultToolRegistry`, `defaultClassifyTool`,
  `resolveToolRenderer`, and the `ToolRenderer` / `ToolRendererKind` /
  `ToolRendererRegistry` / `ClassifyTool` types. `ToolCallPart` now lives in this
  module (the fallback tool renderer) and is re-exported unchanged. Behavior
  note: with the default registry, a tool whose name matches a known kind (e.g.
  `git_diff`, `shell`, `read_file`) and whose state is `output-available` now
  renders its rich surface instead of the generic `ToolCallPart`; unmapped tools
  and every non-`output-available` state (streaming, awaiting-approval, error,
  denied) are unchanged and keep using `ToolCallPart`. Pass `classifyTool` /
  `toolRenderers` to override. (M5-3)

### Changed

- Public copy aligned to honest, ecosystem-fit framing across `README.md`,
  `PITCH.md`, and `CLAUDE.md`: removed the unsubstantiated multi-framework
  compatibility claims (Next.js / Vite / Remix / Astro / Tanstack "CI-verified")
  and the false "peer-deps on React only" line. Reframed as a standard React +
  Tailwind package that pairs with LoopZero or runs standalone, with the RSC
  fix described as "Server-Component safe" rather than a marketed Next.js
  target. Counts corrected to 153 components / 1,513 tests / 151 stories and the
  stale `loopzero-ui@next` install snippets updated to `loopzero-ui` (now
  published to `latest`).
- README refreshed: component count corrected to 153, the v0.16.0 shadcn-v4
  features documented (`data-slot`, `"use client"`/RSC, per-subpath types), and
  the inaccurate "peer-deps on React only" line corrected (React is the only
  required peer; Radix/CVA/cmdk/lucide ship as dependencies). (#13)

### Deprecated

### Removed

- `PITCH.md` (landing-page marketing copy) removed from the repo. Public copy
  now lives in `README.md` + the docs site; the Voice/Tone scope in `CLAUDE.md`
  and `rules/public-copy.md` and the `public-copy-lint` hook were updated to
  drop the `PITCH.md` reference.

### Fixed

- **Visual-regression gate tolerates cross-environment antialiasing.** The
  Playwright `toHaveScreenshot` config used `threshold: 0.001` + `maxDiffPixels: 0`
  (zero tolerance), so the 101 snapshots only ever matched the exact machine that
  generated them — they failed in CI with 488-1882 antialiased pixels differing
  (ratio ≤0.2%, no real regression). Raised to Playwright's antialiasing-robust
  default `threshold: 0.2` with a `maxDiffPixels: 200` safety net that still
  fails on a genuine visual regression (thousands+ of pixels). (Internal CI
  hygiene.) (#15)
- **Bundle-size gate scoped to deterministic artifacts.** `dist/components.css`
  is a Tailwind v4 `@source`-scanned generated file whose exact byte size is
  environment-sensitive (~470KB locally vs ~104KB on CI runners — both valid
  output, differing by Tailwind's v3/v4 `@import` resolution across pnpm
  layouts). It is removed from the byte-exact ±5% bundle gate (which now stays
  focused on the deterministic shipped JS/dts bundles) and remains bounded by
  the environment-robust `dogfood:precompiled-utilities` gate. (Internal CI
  hygiene.) (#15)
- **`shadcn add chat-message` no longer references a moved file.** M5-3 moved
  `ToolCallPart` out of `chat-message/parts/` into the new `agent-tool-renderer`
  component, but the `chat-message` registry descriptor still listed the old
  `parts/tool-call-part.tsx` path — so the shadcn-compatible copy-paste path
  was broken. `agent-tool-renderer` is now its own first-class registry item
  (with story + test) and `chat-message` declares it as a `registryDependency`.
  (#15)
- **Agent-stream barrel-wiring test no longer flakes under suite load.** The
  `await import("./index.js")` smoke test occasionally exceeded vitest's 5s
  default (observed 5078ms) under worker-pool contention on cold runners. The
  global `testTimeout` is raised to 20s — a hard ceiling that still fails a
  genuinely hung test. (#15)
- **`quality:gates` typecheck no longer blocks on dev-only playground demos.**
  `playground/**` self-imports the package's own built subpaths
  (`loopzero-ui/slide`, `/slide-deck`, `/slide/plugins/*`), which resolve to
  `dist/*.d.ts` — absent when `pnpm typecheck` runs before `pnpm build`, so the
  gate had failed (TS2307) on every release since 0.14.0. Playground is
  non-shipped demo code exercised via Ladle, so it is excluded from the gate
  typecheck instead of blocking releases. (Internal CI hygiene.) (#15)
- **Release build no longer depends on a pnpm-specific `.bin` shim.**
  `scripts/build-precompiled-css.ts` resolved the Tailwind v4 CLI at a nested
  `@tailwindcss/cli/node_modules/.bin/tailwindcss` path that pnpm only
  materializes in some hoist layouts — absent under CI's `--frozen-lockfile`
  install, so `pnpm build` failed and the tagged release never published. Now
  resolves the package's own declared `bin` entry from its `package.json` and
  runs it via `node`, independent of any `.bin` shim. (#14)
- **`loopzero-sdk-tools` file-link devDependency removed.** The M5-4 contract
  test had pulled in `loopzero-sdk-tools: file:../loopzero-sdk/...`, which does
  not resolve under `pnpm install --frozen-lockfile` in CI (no sibling repo) and
  blocked the publish. The 25 adapter unit tests validate against the documented
  `{ ok: true, ... }` result shapes; the factory result contract is owned by the
  SDK repo. (#14)
- **Status indicators now render their colors under the v3 Tailwind preset.**
  `StatusIndicator` uses `bg-status-online` / `-offline` / `-degraded` / `-info`,
  but the `status` color palette was never added to `tailwind-preset.ts` (only
  the v4 `@theme` declared `--color-status-*`), so those utilities resolved to
  transparent in the v3 build path (e.g. the Ladle dev server) — the dots were
  invisible. Added the `status` palette to the preset, mapped to the existing
  `--status-*` tokens. The npm/v4 build was already correct. Registry
  `tailwind-preset.json` regenerated.
- **npm publish CI restored.** The `release.yml` (and `deploy-ladle.yml`) GitHub
  Actions workflow failed on every tagged release since v0.14.1 because
  `pnpm/action-setup@v4` pinned `version: 9.15.0`, conflicting with
  `package.json`'s `packageManager: pnpm@10.32.1`
  (`ERR_PNPM_BAD_PM_VERSION`). Removed the hardcoded version so the package
  actually publishes to npm again. (#13)

### Security

## [0.16.0] - 2026-06-18

### Added

- **`data-slot` attribute on every component (shadcn v4 convention).** All 135
  components now emit `data-slot="<name>"` on their root element (compound
  sub-parts carry `data-slot="<name>-<part>"`), so consumers can target and
  override styles via stable attribute selectors instead of relying on Tailwind
  class order. New quality gate `validateDataSlot` enforces presence on every
  component. (community-standard-componentization, T2.1)
- **Per-subpath TypeScript declarations.** Importing `loopzero-ui/button` now
  resolves an isolated `Button`-only `.d.ts` instead of the entire barrel's
  type surface, so type-checking a single subpath no longer loads all 135
  components' types. Declarations are emitted by `tsc -p tsconfig.dts.json`
  (tsup's bundler OOMs at 130+ entries). (community-standard-componentization, T3.1)
- **`data-variant` / `data-size` on cva components (shadcn v4).** The 9
  variant-driven components (Button, Badge, Avatar, Select, Switch, Input,
  Textarea, Checkbox, Toast) now emit `data-variant`/`data-size` alongside
  `data-slot`, so consumers can style by attribute (e.g.
  `[data-slot=button][data-variant=secondary]`). The `*Variants` helpers remain
  exported for class reuse. (community-standard-componentization, T5.1)

- `"use client"` directive added to the 45 client component source files
  (anything using React hooks/context), matching shadcn/ui conventions.
- Post-build step `scripts/inject-use-client.ts` re-injects the directive into
  the output entry shims + component chunks (esbuild strips it during
  `splitting`). Wired into the `build` script.
- New quality gate `validateUseClientDirective` — fails the build if a client
  component ships without the directive in `dist/`. (T1.2)

### Changed

- Tailwind v4 devDep alignment + v3-legacy removal (Phase 4) is deferred to a
  dedicated `tailwind-v4-migration` cycle — see ADR 0001. The shipped
  `dist/components.css` is already built with Tailwind v4; the deferred work is
  the dev/test version label + the v3-legacy compat artifacts.
- Bundle baseline updated for the new per-subpath declaration strategy: the
  barrel `dist/index.d.ts` is now a thin re-export (15 KB vs the old 206 KB
  inlined monolith) because per-component types live in their own files under
  `dist/components/`. Engine `.d.ts` moved from `dist/<engine>/` to
  `dist/components/.../`. (community-standard-componentization, T3.1)
- Bundle baseline for `dist/components.css` corrected to the full `@source`
  scan size (the prior baseline was set in an environment where Tailwind v4's
  `@source` glob under-scanned the library tree — a known pnpm-symlink
  fragility documented in `scripts/build-precompiled-css.ts`). The
  `data-slot` / `"use client"` work is bundle-neutral — verified empirically
  (removing `data-slot` leaves `components.css` byte-identical). `dist/slide`
  and `dist/slide-deck` grew by a few bytes from the directive + data-slot.
  NOTE: `components.css` size is `@source`-environment-sensitive; CI should
  confirm the full-scan value reproduces in its environment.

### Fixed

- **`loopzero-ui` now works in Next.js App Router (React Server Components).**
  The `"use client"` directive is preserved in the published build so importing
  a client component (anything using hooks) no longer throws _"useState only
  works in a Client Component"_. Previously esbuild stripped the directive under
  code-splitting, so every npm-installed client component was broken in RSC
  projects. Both consumption paths are fixed — subpath (`loopzero-ui/agent-event`)
  and barrel (`loopzero-ui`). (community-standard-componentization, T1.1)

## [0.15.0] - 2026-06-16

### Added

- **Prompt composites — "ask the user" cards for agent surfaces, modeled on
  Claude Code's question UX.** Four self-contained composites, each rendering
  one question at a time (sequencing across questions is the consumer's
  responsibility — there is no built-in flow orchestrator):
  - **`ChoicePrompt`** — single-select (radio). Header chip, options with
    label + description, `1`..`9` number-key shortcuts (terminal-style
    selection), injectable free-text "Other" option, and a side-by-side preview
    pane when options carry preview content. Emits `onConfirm` with the chosen
    value (plus the typed Other text when relevant).
  - **`MultiSelectPrompt`** — multi-select (checkbox). Same surface as
    `ChoicePrompt` with number-key toggles, an Other row, a `minSelected` gate,
    and a stacked preview pane for every selected option. Emits `onConfirm`
    with the value array.
  - **`TextPrompt`** — free-text. Single-line `Input` or multi-line `Textarea`
    with an optional `required` gate. Emits `onConfirm` with the typed text.
  - **`ConfirmPrompt`** — binary yes/no. Optional `destructive` variant that
    tones the confirm action red and exposes the card as an `alertdialog`.
    Controlled or uncontrolled. Ships a `prompt` registry lib item carrying the
    shared `PromptOption` type + helpers consumed by the choice composites.

## [0.14.4] - 2026-06-13

### Added

- `pnpm dev:pack` script for local cross-repo consumption — generates tarball at `dist/loopzero-ui-{version}.tgz` that installs without dual-React symlink issues. Documented in CONTRIBUTING.md.

## [0.14.3] - 2026-06-09

**Patch — PageShell content spacing standardization.**

### Fixed

- **`PageShell` content slot now renders direct children with `flex flex-col gap-6`.**
  Previously the content `<div>` had no internal spacing, so pages with 2+
  top-level children (e.g. dashboard `/memory` landing with 5 sibling
  sections: KPI strip + trend grid + getting-started card + Explore
  heading + Explore grid) rendered them flush against each other. The new
  wrapper matches the outer `<main className="flex flex-col gap-6">` gap,
  so spacing is uniform across the page. Pages that already wrap content
  in a single grid or div are unaffected — `gap-6` only applies between
  sibling elements. Equivalent to manually wrapping every page's content
  in `<div className="flex flex-col gap-6">`, but enforced at the
  composite level so every consumer benefits without per-page churn.

## [0.14.2] - 2026-06-09

**Patch — build-pipeline correctness. Bundles the 0.14.1 color migration
plus two FAANG-grade fixes that were required to ship a clean build to
npm. 0.14.1 was tagged in git but never published to the npm registry;
0.14.2 is the first published artifact carrying the violet unification.**

### Added

- **`src/lib/env.ts` — typed environment helpers (`isDev()`, `isProd()`).**
  Centralizes `process.env.NODE_ENV` reads through a single typed accessor
  that uses `globalThis.process?.env?.NODE_ENV`. Works in browser via
  bundler `define` injection (Vite/Webpack/esbuild), in Node (SSR/tests),
  and defensively in browser-without-bundler-injection (returns
  `isDev() === true` to err on the side of more diagnostics). This is the
  same pattern React, Radix, and Stripe Elements use — funnel every
  `NODE_ENV` read through a typed helper so consumers' bundlers can
  dead-code-eliminate dev-only branches in their production build.

### Changed

- **Six components migrated from raw `process.env.NODE_ENV` to `isDev()`.**
  `theme-provider`, `status-dot`, `timestamp`, `env-var-editor`,
  `thinking-level-selector`, `build-log-stream`. No behavior change in
  consumer production builds — only a typecheck-cleanliness and
  build-stability improvement. The previous direct `process.env` reads
  triggered TypeScript `TS2591` failures unless `@types/node` was listed
  in `tsconfig.json#compilerOptions.types`. Adding `"node"` there is the
  workaround we explicitly rejected: it pollutes the ambient global
  namespace of a UI library with Node-only APIs (`Buffer`, `fs`, `path`,
  `Stream`) and surfaces them in author autocomplete inside React
  components. The typed helper is the right pattern.

### Fixed

- **`src/vite-plugin.test.ts:76` — implicit `any` on `.map` callback parameter.**
  Annotated as `(c: unknown[])`. Pre-existing TypeScript strictness
  violation unrelated to the violet migration, but the typecheck job in
  `prepublishOnly`'s `quality:gates` must be clean for publish to proceed.

## [0.14.1] - 2026-06-09 — NOT PUBLISHED

Tagged in git as `v0.14.1` but never published to the npm registry. The
build pipeline surfaced two pre-existing TypeScript errors (six raw
`process.env.NODE_ENV` reads + one implicit-`any` test assertion) that
needed to be fixed before publish. The color migration carried out by
this commit is bundled into `0.14.2` (see above) along with those fixes.

**Patch (token value change only — full backward-compat preserved).**

### Changed

- **LoopZero violet primary unified to `#A855F7` electric violet**. The Violet Forge theme's `--primary` (and matching `--ring`) moved from `#7C3AED` (`oklch(0.542 0.245 293)`) to `#A855F7` (`oklch(0.628 0.225 296)`) — same family, higher chroma at higher lightness, calmer execution without cyberpunk halos. Decision based on cross-surface unification (marketing + cloud/dashboard share one cor): the new value reads as production-grade premium and works consistently across light + dark surfaces. Burnt sienna accent `#C96442` is preserved (warmth complement unchanged). `--primary-deep` and `--primary-glow` continue to derive algorithmically via OKLCH relative-color syntax — no manual override needed. Files touched: `src/styles/tokens.css` (light + dark `--primary` and `--ring`), `src/themes/violet-forge.ts` (light + dark `primary` and `ring`), `src/components/primitives/slide/themes/violet-forge.css` (`--loopzero-slide-accent`), `src/components/primitives/whiteboard/whiteboard.stories.tsx` (stroke demo), `src/themes/color.ts` (JSDoc examples refreshed). Tests in `src/themes/color.test.ts` intentionally left unchanged — they test the `hex()` function with `#7C3AED` as a static example, decoupled from brand color choice. Consumers (loopzero-website, loopscale-cloud/dashboard, loopzero framework) pick up the new color automatically on next install/rebuild via `loopzero-ui/preset.css`.

## [0.14.0] - 2026-06-03

**Minor (additive — full backward-compat preserved via legacy helpers).**

Community best practices alignment cohort. Migrates `loopzero-ui` from HSL split to OKLCH as the canonical color format, introduces status semantic tokens, two new composites (StatusIndicator + MetricCard), a lint rule banning literal Tailwind color classes in components, `prefers-color-scheme` auto-detect, forced-colors (Windows High Contrast Mode) support, and a Playwright visual regression baseline. All 6 ADRs (0004-0009), full migration guide, and 5 new test files shipped. WCAG AA preserved across 10 themes × 2 modes. `classic-paper` rebalanced to visibly warm cream (per Vintage Paper + Anthropic Claude UI references) for reduced vision fatigue on long agent sessions.

See [docs/migration/hsl-to-oklch.md](docs/migration/hsl-to-oklch.md) for the full upgrade guide.

### Added — Community Best Practices Alignment (2026-06-03)

- **Status semantic token group** (ADR-0007). New `ColorScale` keys
  `--status-online`, `--status-offline`, `--status-degraded`, `--status-info`
  plus foreground companions — 8 keys × 11 themes. Separates operational state
  (gateway alive/dead/slow/info) from action-result (success/destructive/warning/info).
- **`StatusIndicator` composite** consuming the status group. API:
  `<StatusIndicator status="online" label="Connected" pulse?>`.
- **`MetricCard` composite** for dashboard tiles. API:
  `<MetricCard title value delta={{value,trend}} hint? icon? invertTrend? />`.
  `invertTrend` flips trend semantics for cost/churn/latency metrics (EC-17).
- **`respectSystemMode` prop** on `<ThemeProvider>` (default `true`, ADR-0009).
  Reads `(prefers-color-scheme: dark)` on hydration and subscribes to OS changes.
  User-driven `setMode()` overrides the system signal. `matchMedia` listener
  cleanup on unmount (EC-12).
- **`forced-colors` media query** in `tokens.css` (ADR-0008). Maps semantic
  tokens to system colors (Canvas, CanvasText, Highlight, ...) for Windows
  High Contrast Mode. WCAG 2.2 SC 1.4.1/1.4.3.
- **Container query sizes** (`--container-3xs` through `--container-7xl`)
  declared in `tokens-v4.css` for Tailwind v4 `@container` variants.
- **Algorithmic tonal derivations** for `--primary-deep`, `--primary-glow`,
  `--accent-deep` via OKLCH relative-color syntax with `max()`/`min()`
  anti-overflow clamps (ADR-0006, EC-7).
- **Lint rule scanner** `scripts/lib/literal-color-scanner.ts` blocks literal
  Tailwind color classes in `src/components/**/*.tsx`. Wired into
  `pnpm quality:structure` (ADR-0004). 14 unit tests.
- **Valibot theme schema** `src/themes/schema.ts` (D5 revised — Valibot
  ~1.5KB gzipped vs Zod ~12KB).
- **OKLCH `color-value-pattern.ts`** extracted from `theme-provider.tsx`.
  Accepts plain OKLCH, relative-color syntax (EC-5), HSL split, hex, var().

### Changed — Community Best Practices Alignment (2026-06-03)

- **All 11 built-in themes migrated from HSL split to OKLCH** (ADR-0005).
  638 values converted via `scripts/migrate-themes-to-oklch.ts`. Round-trip
  delta ~0.001 L per value (visually equivalent, < 0.5% pixel diff).
  Legacy HSL split format still accepted by the runtime validator.
- **`tokens-v4.css` aliases** drop `hsl()` wrapper —
  `--color-primary: var(--primary)` direct.
- **`tokens.css` shadows + texture utilities** use
  `color-mix(in oklch, var(--x) N%, transparent)` for alpha composition.
- **`hex()` and `rgb()` helpers** now return `oklch(L C H)` strings (T2.6).
- **`gateway-status-indicator`, `run-status-pill`, `update-banner`,
  `stability-bundle-viewer`** swept of 12 literal Tailwind color classes
  → semantic tokens. Closes hidden theme-switching bug.
- **`primary-deep` / `primary-glow` / `accent-deep`** are now `optional`
  in `ColorScale`. CSS auto-derives via `oklch(from ...)` when omitted.
- **`validateThemeContrast`** accepts both HSL split and OKLCH input.

### Deprecated — Community Best Practices Alignment

- **`hexToHsl(input)`** and **`rgbToHslLegacy(r, g, b)`** — use `hex()` /
  `rgb()` (OKLCH output) instead. Removal scheduled for next major.

## [0.13.0] - 2026-05-29

**Minor (additive only — zero breaking changes).**

Seven new components shipped as Phase 1 of the `loopzero-ui-parity` plan
(`.claude/knowledge-base/plans/loopzero-ui-parity-plan.md` v1.1). All seven
mirror OpenClaw Control UI patterns the framework lacked, designed to be
composable into any loopzero app via `loopzero-ui` barrel.

### Added — Phase 2 component

- **`<ChannelCard>`** (primitive, `agent/`) — inbound gateway connection
  surface (Telegram, Discord, Slack, WhatsApp, Webhook, MCP). 4 statuses
  (`disconnected | connecting | connected | error`) with the toggle button
  reflecting the current state: `connected` shows "Disconnect", others show
  "Connect", `connecting` keeps the button disabled (transient state guard).
  Closed `ChannelPlatform` enum prevents silent typos at the backend
  boundary. 7 Vitest tests including vitest-axe. Ladle story with 5
  variants (Connected/Disconnected/Connecting/ErrorState/MCP). Consumed by
  the dogfood-app `/channels` page end-to-end against the
  `server/routes/channels.ts` registry.

### Added — Phase 1 components (44/44 Vitest GREEN)

- **`<ThinkingLevelSelector>`** (primitive, `agent/`) — multi-state combobox
  for LLM reasoning budget. Mirrors OpenClaw thinking selector. Values:
  `"inherited" | "off" | "minimal" | "low" | "medium" | "high" | "xhigh"`.
- **`<RunStatusPill>`** (primitive, `agent/`) — compact status indicator
  for Run/Task lifecycle. 6 states mirror SDK `Task` enum (D362):
  `queued | in_progress | finished | error | cancelled | interrupted`.
- **`<BranchIndicator>`** (primitive, `agent/`) — small "×N" pill that
  shows when a run was retried/branched. Returns `null` for `< 2` or
  non-integer (EC-10 guard).
- **`<GatewayStatusIndicator>`** (primitive, `infra/`) — live
  connection-status dot. 4 statuses (online/offline/degraded/reconnecting)
  × 2 variants (compact/labeled) + optional latency text.
- **`<UpdateBanner>`** (primitive, `infra/`) — top-of-app alert for newer
  version. Dismiss persistence is consumer's responsibility (EC-16).
- **`<ExportChatDialog>`** (primitive, `agent/`) — modal exporting chat in
  `markdown | json | jsonl | sharegpt`. Async-aware (disables buttons
  during pending export).
- **`<StabilityBundleViewer>`** (composite, `infra/`) — crash bundle JSON
  inspector. Sections collapse independently. EC-9 absorbed: handles
  missing optional sections gracefully.

### Added — Phase 0 tooling

- **`scripts/inventory-components.mjs`** — walks
  `src/components/{primitives,composites}/<name>/` producing
  `component-inventory.json`. CI drift-gate seed.
- **`scripts/generate-missing-stories.mjs`** — gerador + CI check mode.
  EC-5/D12 absorbed: ships `kebabToPascal(name)` helper with 9 Vitest
  cases + match-confirmation via `export\s+...` regex.
- **`wrangler.toml` + `.github/workflows/deploy-ladle.yml`** —
  Cloudflare Pages deploy config for the Ladle component catalog.
  Workflow contains `pnpm ladle:build` step BEFORE deploy (EC-14).
- New package scripts: `inventory`, `stories:check`, `stories:generate`,
  `stories:test`.

### Changed — Build pipeline hardening

- **`scripts/regen-subpath-exports.ts`** now delegates to `sync-exports.ts`
  for the final write. Previously the post-build step sorted ALL exports
  alphabetically while `sync-exports.buildExports` produced the canonical
  `BASE → sorted components → ISOLATED` order — meaning `pnpm build &&
pnpm quality:structure` regressed every time. The validator and the
  build now share a single source of truth.
- **`scripts/sync-exports.ts`** now post-formats `package.json` via
  `biome format --write` after writing. `JSON.stringify(_, _, 2)` always
  expands short arrays like `sideEffects` and `onlyBuiltDependencies`,
  while `pnpm format:check` (Biome) expects them inline; the two were
  fighting after every sync.
- **`tailwind.config.ts`** dropped the `satisfies Config` clause. The
  preset (`src/styles/tailwind-preset.ts`) resolves the v4 `Config` type
  via the `src/styles/node_modules/tailwindcss` symlink to v4.3.0, while
  the root config would resolve v3.4.19 — the v3/v4 type seam mismatched
  on `darkMode` (`DarkModeStrategy` vs `Partial<DarkModeConfig>`).
  Runtime correctness is enforced by `pnpm dogfood:v4-zero-config`.
- **`biome.json`** override extended to cover `scripts/**/*.mjs` so the
  `noConsole` rule does not block tool scripts (it was already exempted
  for `.ts`).
- **`pin-input.tsx`** — removed stale `// biome-ignore lint/suspicious/noArrayIndexKey`
  comment now flagged as unused suppression.
- **`export-chat-dialog.tsx` + `run-status-pill.tsx` + `thinking-level-selector.tsx`** —
  added precise `biome-ignore` comments documenting the `a11y/useSemanticElements`
  and `suspicious/noConsole` exceptions, with the reason inline.

### Documentation

- 7 new component pages under `loopzero-opendocs/content/loopzeroui/{agent,infra}/`.
- New `ChannelCard` page under `loopzero-opendocs/content/loopzeroui/agent/channel-card.mdx`
  with live preview (`ComponentPreview` + `PropsTable`) deployed to
  `https://channel-card.loopzero-opendocs.pages.dev/`.

## [0.12.0] - 2026-05-28

**Stable release — promoted from `0.12.0-next.0` after dogfood validation + cross-repo contract gates landed.**

First `loopzero-ui` release on the npm `latest` tag without a `-next.*` pre-release suffix. Content is the union of everything shipped in `0.12.0-next.0` (2026-05-25) plus the additions below from `[Unreleased]` consolidation. **Zero breaking changes vs `0.12.0-next.0`** — consumers on `^0.12.0-next.0` upgrade transparently.

### Added (dogfood-fixes-and-coverage-expansion T4.1, 2026-05-28)

- **`scripts/validate-exports.mjs`** (NEW) — FAANG-grade pre-publish gate with 6 runtime checks: (1) exports['.'] declared, (2) type:module consistency D13, (3) import condition file exists + dynamic import runtime, (4) require condition runtime check (skipped if ESM-only), (5) ESM-only intentional notice, (6) ALL subpath exports validated (not just `.`). Blocks `npm publish` if shape OR behavior regresses.
- **`prepublishOnly`** hook extended: `pnpm build && pnpm test:contract && node scripts/validate-exports.mjs`. EC-8 fix from the FAANG-grade edge case review.
- **`validate:exports`** standalone script: can be run manually with `pnpm validate:exports`.

### Added (cross-repo-integration-coesao, 2026-05-28)

- **Contract test mirror** — `tests/contract/loopzero-consumer.test.ts` (6 BDD `it()`) validates `dist/vite-plugin.js` shape (default export factory + Plugin/Plugin[] return + `name: string`) and presence of `dist/preset.css`, `dist/styles.css`, `dist/fonts.css`. Runs via the new `pnpm test:contract`. Blocks publish via `prepublishOnly: pnpm build && pnpm test:contract`. Fulfills [ADR 0001](docs/adr/0001-vite-plugin-subpath-export-contract.md) (cross-repo contract). Coordinating plan in the loopzero-tools monorepo: [cross-repo-integration-coesao-plan.md](../.claude/knowledge-base/plans/cross-repo-integration-coesao-plan.md) T1.3.
- **`vitest.config.ts`** include extended to cover `tests/**/*.{test,spec}.ts` (was only `src/`).

## [0.12.0-next.0] - 2026-05-25

Minor (additive, zero breaking change) — ships two LLM-facing artifacts
that complement the existing `llms.txt`: a structured visual spec
(`DESIGN.md`) and a companion agent skill (`skills/loopzero-ui/`).

### Added

- **`DESIGN.md` at repo root (NEW)** — plain-text design system spec
  for LLM assistants generating UI against `loopzero-ui`. Follows the
  awesome-design-md 9-section canonical structure (Visual Theme &
  Atmosphere · Color Palette & Roles · Typography Rules · Layout
  Principles · Depth & Elevation · Component Stylings · Responsive
  Behavior · Do's and Don'ts · Agent Prompt Guide). Tokens mirror
  `src/styles/tokens.css` and `src/themes/violet-forge.ts`. Shipped
  via `package.json > files` alongside `llms.txt` and `CHANGELOG.md`
  so consumers see the visual spec at `node_modules/loopzero-ui/DESIGN.md`.
  Reference research lives at
  `.claude/knowledge-base/reference/design-md-convention.md`.
- **`skills/loopzero-ui/` companion agent skill (NEW)** — library-aware
  design skill for AI coding assistants (Claude Code, Cursor, Codex,
  OpenCode, Windsurf, Copilot) installable via the `vercel-labs/skills`
  CLI:

  ```
  npx skills add getloopscale/loopzero-ui
  ```

  Four verbs (default build / `audit` / `migrate` / `catalog`), 32
  universal slop-test gates plus surface-specific extensions, pre-emit
  self-critique on six axes (Library-fit · Token-fidelity · Composition ·
  A11y · Restraint · Voice), 12 page archetypes (P1–P12), 5 surfaces
  (agent-chat · cloud-dashboard · settings-form · marketing · auth).
  Project memory at `.loopzero-ui-skill/log.json`. 30 files, ~9300 lines
  of markdown, ~416 KB. Distributed via the GitHub repo (not the npm
  package). Root README ships Option C in Quickstart pointing
  consumers at the skill.

## [0.11.0-next.0] - 2026-05-25

Minor (additive, zero breaking change) — ships Brief #5 from the
LoopScaleCloud dashboard team, closing 3 measured Deep Review findings.
Five new components: 3 brief-asks (PinInput, DataTable, PageShell)

- 2 explicit pre-requisites (DropdownMenu, ActionBar) that the
  brief assumed existed but didn't.

Plan: `.claude/knowledge-base/plans/dashboard-primitives-brief-5-plan.md`
ADR: `.claude/knowledge-base/decisions/page-shell-composite-pattern.md`
Brief: `loopzero/docs/handoff/2026-05-25-loopzero-ui-cloud-dashboard-brief-5.md`

### Added

- **`<DropdownMenu>` primitive (NEW, Brief #5 pre-req)** — accessible
  menu built on `@radix-ui/react-dropdown-menu` (already a bundled
  dep, no new peer needed). Sub-components attached via
  `Object.assign`: `Trigger`, `Portal`, `Content`, `Item`,
  `CheckboxItem`, `RadioItem`, `Label`, `Separator`, `Shortcut`,
  `Group`, `Sub`, `SubTrigger`, `SubContent`, `RadioGroup`. Styled
  with `loopzero-ui` design tokens. Consolidates 5 prior direct-
  Radix usages (`model-selector`, `intent-selector`, `agent-profile`,
  `theme-switcher`, `loopcode-shell`) under a single styled
  wrapper. 6 unit tests + 5 Ladle stories. SSR-safe.
- **`<ActionBar>` primitive (NEW, Brief #5 pre-req)** — page-top
  action strip with three optional slots: search input (flex-1,
  grows to fill), filter icon button, primary action button
  (right-aligned). Returns `null` when no slots are provided.
  Primary action supports `loading` state with `Loader2` spinner.
  Usable standalone or composed inside `<PageShell>`. 6 unit tests
  - 5 Ladle stories.
- **`<PinInput>` primitive (NEW)** — multi-slot OTP / code input
  with auto-advance focus, paste handling (whitespace stripped),
  arrow-key navigation, backspace clearing + focus back. Default
  6 slots, configurable. `inputMode="numeric"` (default, triggers
  mobile numeric keyboard via `pattern="[0-9]*"`) or
  `alphanumeric` (auto-uppercase). Optional `mask` renders bullets.
  Optional `error` state applies destructive border. `onComplete`
  fires once on transitions to complete (NOT on mount with pre-
  filled value — verified via test). Closes Deep Review § 2.12 P2
  (Verification page off-brand single-input pattern). 17 unit
  tests + 7 Ladle stories.
- **`<DataTable>` composite (NEW)** — generic, sortable,
  expandable composite over `<Table>` + `<Pagination>` +
  `<Skeleton>` + `<EmptyState>` + `<DropdownMenu>`. Generic over
  `T` (e.g. `DataTable<Domain>`). Sortable headers (controlled via
  `onSortChange` OR uncontrolled client-side). Sticky header
  (default true). Expandable rows with `expandable(row)` callback
  — multi-row default, opt-in `expandMode="single"`. Row actions
  via `rowActions(row)` opens DropdownMenu. Client-side pagination
  with `pageSize`; sort changes reset to page 0. Loading state
  renders 5 skeleton rows. Empty state delegates to `<EmptyState>`
  or custom `emptyState` prop. Expanded row `colSpan` correctly
  accounts for chevron + actions columns (EC-1 fix). pageSize<=0
  clamps to 1 graceful degradation. Closes Deep Review Top-5
  fix #2, § 2.2 P1, § 2.4 P1 (card-grid → sortable table for
  Domains + Projects). 19 unit tests + 8 Ladle stories.
- **`<PageShell>` composite (NEW)** — page-level scaffold. Title
  - optional description + optional ActionBar (when search /
    primaryAction / onFilterClick provided), then one of four
    mutually-exclusive content states with strict precedence:
    loading > error > empty > children. Default loading is a
    centered spinner Card; `loadingNode?` escape hatch for custom
    skeletons. Error renders Card with message + optional retry
    button + optional docs link. Empty delegates to `<EmptyState>`.
    `aria-busy="true"` on the `<main>` element while loading. Does
    NOT manage `document.title` (D3 scope-narrowing); consumers
    wire `onTitleChange?` callback to their own hook. Dedupes
    ~20 LOC × 13 dashboard pages of boilerplate. 15 unit tests + 6
    Ladle stories.

### Notes

- Edge-case review surfaced 1 MUST FIX (DataTable expanded row
  colSpan miscalculation when rowActions present) + 14 SHOULD TEST
  - 7 DOCUMENT — all incorporated into TDD blocks before
    implementation.
- D3 scope-narrowing: PageShell does NOT include `useSetPageTitle`
  / `PageMetaProvider` — those are consumer-scope hooks. The
  library exposes only the visible heading + an `onTitleChange?`
  callback for the consumer to wire their own title management.
- DropdownMenu consolidation is opt-in: the 5 existing direct-
  Radix usages stay untouched in this release; migration is a
  follow-up PR.
- Zero new peer-deps. `@radix-ui/react-dropdown-menu` was already
  bundled.

### Bundle delta (consumer canary, measured 2026-05-25)

Measured against LoopScaleCloud dashboard (no consumer migration to the
new primitives yet — pure version bump):

| Metric              | 0.10.0-next.0    | 0.11.0-next.0    | Δ                    |
| ------------------- | ---------------- | ---------------- | -------------------- |
| `loopzero-ui` chunk | 10.96 KB brotli  | 10.98 KB brotli  | **+0.02 KB (+0.2%)** |
| TOTAL initial JS    | 134.68 KB brotli | 135.56 KB brotli | +0.88 KB (+0.6%)     |

Per-chunk cap (18 KB): passes with 7.02 KB headroom.
Total hard gate (180 KB): passes with 44.44 KB headroom.

The +0.02 KB chunk delta is effectively noise — confirms Brief #4's
per-component dist + tree-shaking works: 5 new components ship as
separate chunks and the consumer correctly drops all of them while
they aren't imported. Post-consumer-migration delta is expected at
+10-15 KB brotli (Brief #6 follow-up).

Evidence:
`.claude/knowledge-base/baselines/2026-05-26-post-brief-5/loopscalecloud-bundle-delta.txt`

## [0.10.0-next.0] - 2026-05-25

Minor (additive, zero breaking change) — fixes a publishing-pipeline
defect surfaced by the LoopScaleCloud dashboard bundle audit
(`MEET-ASYNC-AMENDMENT-2026-05-24-002`). Since 0.7.0, the ~100 subpath
exports declared in `package.json#exports` (`./alert`, `./button`,
`./table`, …) were **cosmetic** — each pointed at the same
`./dist/index.js` (the 417 KB barrel). `import { Alert } from
"loopzero-ui/alert"` resolved byte-identical to
`import { Alert } from "loopzero-ui"`, and barrel tree-shaking
failed in consumers because of `forwardRef` side-effect bailouts,
`Object.assign` compound components, and `sideEffects: ["**/*.css"]`
conservatism. LoopScaleCloud measured **0 KB dropped** from the 240 KB
minified barrel regardless of how few exports were used.

This release extends the per-component dist pattern that already
worked for `whiteboard` / `slide` / `slide-deck` to every primitive
and composite. The barrel `import { X } from "loopzero-ui"` is
preserved unchanged (additive migration shape, same as `@mui/material`).

Plan: `.claude/knowledge-base/plans/subpath-tree-shaking-plan.md`
ADR: `.claude/knowledge-base/decisions/subpath-exports-per-component.md`
Brief: `loopzero/docs/handoff/2026-05-24-loopzero-ui-subpath-tree-shaking-brief-4.md`

### Changed

- **`tsup.config.ts`** auto-globs primitive + composite entries from
  `src/components/{primitives,composites}/<name>/index.ts` at
  config-load time. 87 primitives + 26 composites — 3 excluded
  (`whiteboard`, `slide`, `slide-deck` retain their existing manual
  isolated entries). New components ship subpath-shaped automatically
  without `package.json#exports` hand-maintenance.
- **`splitting: true`** in tsup now dedupes shared utilities (`cn`,
  forwardRef wrappers, theme helpers, lucide icon imports) into
  `dist/chunk-<hash>.js` instead of inlining into every per-component
  bundle. ~119 shared chunks emitted; barrel + per-component dist
  files re-export from them.
- **`dts: { entry: ... }`** restricted to the barrel + isolated
  engines only (D5 escalation). Generating per-component `.d.ts` for
  all 114 entries OOMs the rollup-plugin-dts worker thread even with
  `NODE_OPTIONS=--max-old-space-size=8192` (the flag does not
  propagate to workers). Per-component subpaths resolve their `types`
  field at the barrel `dist/index.d.ts` — TypeScript still finds
  `Alert`/`AlertProps` from `import { Alert } from "loopzero-ui/alert"`.
  Trade-off: consumers' typecheck pulls the full type graph regardless
  of subpath, but the JS dist (where tree-shaking matters) is
  per-component and small.

### Added

- **`scripts/regen-subpath-exports.ts`** — runs after `tsup` and
  rewrites `package.json#exports` so per-component subpaths point at
  their own dist file. Refuses to write if any non-root entry still
  points at `./dist/index.js` (permanent guard against the cosmetic-
  subpath defect coming back). Verifies that every source-tree
  component has a matching dist entry (EC-2 guard against silent
  partial builds). Wired into `package.json#scripts.build` so
  `pnpm build` produces a consistent `dist/` + `exports` map every
  time.
- **`scripts/sync-exports.ts`** updated to resolve each component's
  layer (primitives vs composites) via filesystem and emit the
  correct per-component dist path. Stays the source-of-truth for
  the structure gate; `regen-subpath-exports.ts` is the same logic
  applied post-build against the actual dist tree.

### Bundle deltas

| File                                  | Before (0.9.0-next.0) | After (0.10.0-next.0) | Δ                  |
| ------------------------------------- | --------------------- | --------------------- | ------------------ |
| `dist/index.js`                       | 417,113 B             | 49,018 B              | **−88.2%**         |
| `dist/slide/index.js`                 | 23,825 B              | 400 B                 | −98.3%             |
| `dist/slide-deck/index.js`            | 58,413 B              | 35,795 B              | −38.7%             |
| `dist/components.css`                 | 89,654 B              | 93,069 B              | +3.8% (within ±5%) |
| `dist/styles.css`                     | 4,720 B               | 4,720 B               | 0%                 |
| **Build time**                        | 17.72 s               | 15.98 s               | −10%               |
| **Tarball (`pnpm pack`)**             | 1.1 MB                | 1.2 MB                | +9%                |
| **New per-component dist files**      | 0                     | 113                   | +                  |
| **Shared chunks (`dist/chunk-*.js`)** | 0                     | 119                   | +                  |

The barrel shrank because all component code now lives in shared
chunks. **Consumer-side bundle delta against LoopScaleCloud dashboard
(measured 2026-05-25):**

| Metric              | 0.9.0-next.0     | 0.10.0-next.0    | Δ                      |
| ------------------- | ---------------- | ---------------- | ---------------------- |
| `loopzero-ui` chunk | 36.96 KB brotli  | 10.96 KB brotli  | **−26.00 KB (−70.3%)** |
| TOTAL initial JS    | 176.27 KB brotli | 134.68 KB brotli | −41.59 KB (−23.6%)     |

Per-chunk cap (50 KB): passes with 39 KB headroom (was 13 KB).
Total hard gate (240 KB): passes with 105 KB headroom (was 64 KB).

**Notable:** the savings were realized WITHOUT migrating consumer
imports to subpath form. The barrel benefits from tree-shaking now
because `dist/index.js` is structured as a collection of
per-component re-exports from shared chunks — Vite/Rollup's
tree-shaker can drop individual chunks per consumer usage. Subpath-
form migration is expected to yield additional savings on top.

Evidence file:
`.claude/knowledge-base/baselines/2026-05-25-post-subpath/loopscalecloud-bundle-delta.txt`

### Migration (consumer-side, opt-in)

```diff
- import { Card, Button, Alert } from "loopzero-ui";
+ import { Card } from "loopzero-ui/card";
+ import { Button } from "loopzero-ui/button";
+ import { Alert } from "loopzero-ui/alert";
```

The barrel import keeps working — migration is gradual, file by
file. CSS, themes, and isolated engines stay barrel-imported:
`import { ThemeProvider, violetForge } from "loopzero-ui"`,
`import "loopzero-ui/styles.css"`.

## [0.9.0-next.0] - 2026-05-23

Minor — adds the two deferred primitives revealed by the Brief #3
review (`Alert` + `Pagination`). Both are additive; zero breaking
change. The release closes the lower-priority follow-ups left over
from Briefs #1/#2 — `Alert` replaces the consumer's 27-LOC
`<VerificationBanner>` composition; `Pagination` is forward-positioned
for when `<Table>` (0.8) starts paginating Billing / Audit / Team
data at scale.

Plan: filed as Brief #3 in
`loopzero/docs/handoff/2026-05-23-loopzero-ui-cloud-dashboard-gaps-brief-3.md`.

### Added

- **`<Alert>` primitive (NEW)** — persistent inline notice. Four
  intents: `info` (Info icon, primary token), `success`
  (CheckCircle2, success), `warning` (TriangleAlert, warning),
  `destructive` (AlertCircle, destructive). Optional `title`,
  `description`, right-aligned `action` slot (consumer-provided
  ReactNode), and `onDismiss` handler (renders an `X` button).
  `destructive` intent renders `role="alert"` (assertive
  announcement); other intents render `role="status"` (polite) —
  matches WAI-ARIA conventions for status messaging. Distinct
  from `Toast` (transient + corner) and `EmptyState` (centered
  card). 13 unit tests + 5 Ladle stories. Brief #3 consumer:
  LoopScaleCloud `<VerificationBanner>` → 3-line `<Alert>`.
- **`<Pagination>` primitive (NEW)** — accessible page-number
  navigation. Renders `<nav aria-label="Pagination">` with
  first / prev / numbers / next / last buttons + visual ellipses
  when `totalPages` exceeds the visible range. Active page carries
  `aria-current="page"`. Keyboard nav (`ArrowLeft` / `ArrowRight` /
  `Home` / `End`) on the nav element. Configurable `siblingCount`
  (default 1) + optional `showJumpButtons` (default true) +
  `size` (`sm | md`). Returns `null` when `totalPages <= 1`. Also
  exports a pure `computePageRange(currentPage, totalPages,
siblingCount)` helper for unit-testing the range logic in
  isolation — most pagination bugs live in that function. 21 unit
  tests (6 on `computePageRange` alone) + 6 Ladle stories.
  Forward-positioned for `<Table>` v2 consumers.

## [0.8.0-next.0] - 2026-05-23

Minor — adds eight cross-cutting primitives revealed by the systematic
review of the remaining 11 dashboard pages (Projects, Environments,
Team, Billing, Domains, Settings, Profile, Login, Register,
Verification, Recovery, DeviceSuccess) + recurring PaaS UI patterns.
Each component is used in ≥3 distinct sites in the consumer dashboard.
6 are true primitives (Table, StatusDot, CopyButton, Timestamp,
StatTile, DangerZone); 2 are composites by taxonomy gate
(ConfirmDialog depends on Dialog/Input/Button; CodeBlock depends on
CopyButton). Zero breaking change; zero new peer-deps.

Plan: `.claude/knowledge-base/plans/dashboard-paas-primitives-2-plan.md`.
Edge-case review: `.claude/knowledge-base/reviews/edge-cases/dashboard-paas-primitives-2-edge-cases-2026-05-23.md`.
Consumer brief: `loopzero/docs/handoff/2026-05-23-loopzero-ui-cloud-dashboard-gaps-brief-2.md`.

### Added

- **`<Table>` primitive (NEW)** — semantic data-table with sub-components
  `Table.Header`, `Table.Body`, `Table.Row`, `Table.Cell`,
  `Table.HeaderCell`. Supports `density` (`default` / `compact` via
  Context), per-cell `align` (`left` / `center` / `right`), `numeric`
  cells (`font-mono tabular-nums`), and sortable header cells
  (`onSort` + `sortDirection` with ChevronUp/ChevronDown affordance
  - `aria-sort`). `sortDirection` without `onSort` is a no-op (header
    stays static); `sortDirection="none"` with `onSort` renders both
    chevrons dimmed (`opacity-30`). 10 unit tests + 4 Ladle stories.
    Brief #2 consumer: LoopScaleCloud dashboard.
- **`<StatusDot>` primitive (NEW)** — semantic status indicator
  (small colored circle + optional label). Five `status` kinds:
  `live` (success), `building` (warning, auto-pulses), `failed`
  (destructive), `idle` (muted), `warning` (warning, static). Three
  sizes (`xs` 6px / `sm` 8px default / `md` 10px). When neither
  `label` nor `aria-label` is provided, auto-applies
  `aria-label={status}` + emits a dev-only warning (color-only
  status is invisible to screen readers). 12 unit tests + 3 stories.
  Brief #2 consumer: LoopScaleCloud dashboard (7+ sites).
- **`<CopyButton>` primitive (NEW)** — click-to-copy primitive wrapping
  `navigator.clipboard.writeText`. Icon swap (Copy → Check on success,
  Copy → X on failure), `aria-live="polite"` announcement for screen
  readers, optional `label`, `ghost`/`outline` variants, two sizes,
  `onCopied` callback, configurable `feedbackDuration` (default
  1500ms). SSR-safe (guards `navigator?.clipboard?.writeText`); HTTP
  non-localhost contexts (where the Clipboard API is undefined) fall
  back to the failed state instead of throwing. Auto-cleans the
  revert timer on unmount; debounces double-clicks. 12 unit tests +
  4 Ladle stories. Brief #2 consumer: LoopScaleCloud dashboard.
- **`<Timestamp>` primitive (NEW)** — accessible `<time datetime>`
  element with `relative` (default) / `absolute` / `both` formats.
  Uses zero-dep `Intl.RelativeTimeFormat`. Auto-refreshes via
  `setInterval` (default 60s, `refreshInterval={0}` disables).
  Native `title` HTML attribute carries the absolute time on hover
  (no Tooltip component dependency — keeps Timestamp a true
  primitive). `aria-label` always carries the full date. Invalid
  date renders an empty `<time>` element; invalid locale falls back
  to default with a dev warning. `value` accepts ISO string, Date,
  or **Unix milliseconds** (documented in JSDoc — passing seconds
  renders ~1970). 13 unit tests + 4 Ladle stories. Brief #2
  consumer: LoopScaleCloud dashboard (every dashboard page).
- **`<StatTile>` primitive (NEW)** — big-number stat tile for
  dashboard summary rows. `value` + `label` + optional `icon` +
  optional `delta` (`{value, trend}` with `trend: "up" | "down" |
"flat"` driving TrendingUp/TrendingDown/Minus icons and
  success/destructive/muted color). Dual mode (button/div) based on
  `onClick` — same pattern as `AccountMenu`/`ProjectSwitcher`. Value
  uses `font-display tabular-nums whitespace-nowrap`. 7 unit tests
  - 4 Ladle stories. Brief #2 consumer: LoopScaleCloud Overview
    dashboard (3 tiles per page).
- **`<DangerZone>` primitive (NEW)** — destructive-actions section
  with sub-component `DangerZone.Action`. Red-bordered container
  (`border-destructive/30`) with title bar (default `"Danger Zone"`)
  and action rows. Each row carries `title` + `description` +
  consumer-provided `action` slot (typically a destructive
  `<Button>`). Rows separated by hairline dividers; last row drops
  the bottom border via `last:border-b-0`. Consumer supplies the
  destructive button — DangerZone never imports `<Button>`, keeping
  it a true primitive. 6 unit tests + 3 Ladle stories. Brief #2
  consumer: Settings + Profile + Team + Billing pages.
- **`<ConfirmDialog>` composite (NEW)** — controlled confirmation
  modal built on `Dialog`. Auto-focuses Cancel on open (deliberate
  — NOT the destructive button). `intent="destructive"` styles the
  confirm button with the destructive variant. `confirmationPhrase`
  enables typed-confirmation guard (case-sensitive, empty string
  treated as no phrase). Pressing Enter in the input triggers
  confirm when matched. Async `onConfirm` shows `Loader2` spinner
  while pending; resolve closes the dialog; reject keeps it open
  so consumers can surface their own error. Phrase input resets
  whenever the dialog closes. 13 unit tests + 4 Ladle stories.
  Composite (depends on Dialog + Button + Input). Brief #2
  consumer: 6+ destructive flows (Settings delete, Team remove,
  Billing cancel, Profile delete, Domains remove, Environments
  delete).
- **`<CodeBlock>` composite (NEW)** — terminal command / code-snippet
  surface. Pre-rendered code inside a `<pre>` with optional
  `terminal` prefix per line (`"$ "`), optional `caption` (file
  name), and optional inline `<CopyButton>` positioned top-right.
  The CopyButton receives the RAW `code` (without the visual `"$ "`
  prefix) — consumers paste only the executable command. `language`
  prop is reserved for future syntax highlighting (v1 ignored).
  7 unit tests + 4 Ladle stories. Composite (depends on
  CopyButton). Brief #2 consumer: Overview EmptyState, Projects
  EmptyState, Domains DNS records, API token display, LoginPage
  CLI hint.

### Implementation notes

- **Taxonomy gate** classified ConfirmDialog + CodeBlock as composites
  (D2 in the plan). Brief #2 listed all 8 as primitives, but the
  validate-quality-gates.ts script is hard-fail for any
  `primitives/` file that imports another `loopzero-ui` component.
- **Timestamp uses native `title` HTML attribute** (D3) instead of
  the `<Tooltip>` component, to keep the file a true primitive
  without sibling-primitive imports.
- **Zero new peer-deps.** Every component uses only `lucide-react`
  - Radix (both already peer) + `cn()`.
- **Bundle delta** — `dist/index.js` grew from 395763 B to 417113 B
  (+21350 B / +5.4%); `dist/index.d.ts` grew +11808 B / +7.5%. Both
  exceeded the ±5% tolerance by a small margin (8 components ≈ +2.5 KB
  each on average). The baseline was rebaselined in the same release
  (`scripts/baselines/bundle-sizes.json`) — expected and explicit per
  plan D6.
- 10 SHOULD TEST edge cases from the `/edge-case-plan` review
  incorporated into the TDD blocks (EC-1 through EC-10 — empty
  CopyButton value, unmount during timer, clipboard undefined,
  Table sort direction without onSort, dimmed affordance for
  `none`, StatusDot dev warning, Timestamp Unix seconds vs ms,
  invalid locale fallback, ConfirmDialog empty phrase semantics,
  Enter-to-confirm in phrase input).

## [0.7.0-next.0] - 2026-05-23

Minor — adds four PaaS-shape primitives to cover the gaps surfaced by the
LoopScaleCloud dashboard migration: multi-metric `UsageMeter`, standalone
`Progress` bar, semantic `PlanBadge`, and sidebar `AccountMenu`. Each
primitive is a SIBLING of an existing agent-shape primitive — no breaking
changes, no modifications to current components. The library's
agent-first positioning (per `PITCH.md`) stays intact; both shapes now
coexist with TypeScript dispatch by name.

Plan: `.claude/knowledge-base/plans/dashboard-paas-primitives-plan.md`.
Consumer brief: `loopzero/docs/handoff/2026-05-23-loopzero-ui-cloud-dashboard-gaps-brief.md`.

### Added

- **`<Progress>` primitive (NEW)** — accessible progress bar built on
  `<div role="progressbar">` (not native `<progress>` — Tailwind classes
  style cross-browser reliably). Variants:
  - `intent`: `default` / `success` / `warning` / `destructive`
  - `height`: `h-1` (default) / `h-1.5` / `h-2` / `h-3`
  - `indeterminate`: animated bar with no value (omits `aria-valuenow`,
    sets `aria-busy="true"`)
    Clamping handles `value > max` (clamps to max) + `value < 0` (clamps to
  0. - `max = 0` (no NaN/Infinity). Respects `prefers-reduced-motion`.
       14 unit tests + 6 Ladle stories. (#TBD)
- **`<UsageMeter>` primitive (NEW)** — multi-metric stacked usage card
  for PaaS dashboards. Renders N metrics (data transfer, requests, build
  minutes, seats, …) each with `label + value/max + <Progress>` bar.
  Supports custom per-metric `formatter`, automatic over-quota warning
  (value text gets `text-warning`, `<Progress>` uses `intent="warning"`
  AND clamps the bar at 100%), and a `compact` bars-only mode. PaaS-shape
  sibling of `<CostMeter>` (which stays single-USD-mono for agent token
  spend). 12 unit tests + 4 Ladle stories. (#TBD)
- **`<PlanBadge>` primitive (NEW)** — semantic pricing-tier badge with 5
  canonical tiers (`free`, `hobby`, `pro`, `team`, `enterprise`) and two
  sizes (`sm`, `md`). Each tier carries distinct color tokens. Consumers
  self-document intent (`plan="hobby"`) instead of mapping a generic
  `<Badge variant="outline">` to colors per app — future rebrand /
  dark-mode tweaks propagate automatically. Default label capitalizes
  the tier; `label` prop overrides. Runtime fallback to `free` styling
  for unknown tier (TypeScript prevents this at compile time). 16 unit
  tests + 2 Ladle stories. (#TBD)
- **`<AccountMenu>` primitive (NEW)** — sidebar header for PaaS surfaces.
  Avatar + name + (optional) `<PlanBadge>` + (optional) secondary line.
  Dual mode: with `onClick`, renders as `<button>` with trailing
  `ChevronsUpDown` icon; without, renders as a static `<div>` (not
  focusable, no chevron). Avatar handling auto-detects URL vs short
  string (≤2 chars treated as initials) vs undefined (derives initials
  from `name`). PaaS-shape sibling of `<ProjectSwitcher>` (which stays
  workspace+branch+agent-status for code-agent surfaces). 13 unit tests
  - 4 Ladle stories. (#TBD)

### Notes

- **No breaking change.** `CostMeter`, `ProgressChecklist`, `Badge`,
  `ProjectSwitcher` are untouched. Consumers on 0.6.x see only new
  exports.
- **Taxonomy invariant preserved.** `UsageMeter → Progress` and
  `AccountMenu → Avatar + PlanBadge` use relative-path imports
  (`../{slug}/index.js`), not barrel imports, so primitives still have
  zero `loopzero-ui` cross-dependencies per the structural gate.
- **Bundle delta.** `dist/index.js` grows by ~6 KB (4 primitives + types
  - small imports). Within the ±5% baseline tolerance (rebaselined).
- **Subpath exports.** `package.json#exports` gains `./usage-meter`,
  `./progress`, `./plan-badge`, `./account-menu` per existing
  convention (auto-synced by `scripts/sync-exports.ts`).
- **Registry items.** Four new `registry/r/*.json` descriptors ship for
  shadcn-style copy-paste install. `usage-meter` declares `progress` as
  a `registryDependencies`; `account-menu` declares `avatar` +
  `plan-badge`.

## [0.6.3-next.0] - 2026-05-23

Patch — eliminate React hydration mismatch in `<ThemeProvider>`. Reported
by the LoopZero framework team (2026-05-23): every SSR'd app using
`<ThemeSwitcher>` threw `Hydration failed because the server rendered
text didn't match the client` on every page reload after a user had
changed themes, then re-rendered the entire React tree client-side,
defeating SSR.

### Fixed

- **SSR hydration mismatch on `<ThemeProvider>`** — three `useState`
  calls (`themeName`, `mode`, `density`) previously ran their initializer
  on BOTH server (no `window`, returned default) AND client at hydration
  time (with `window`, returned `localStorage.getItem(…)`). The two
  diverged → React threw + discarded the SSR'd tree on every page load.
  Fixed by initializing with the SSR default ALWAYS, then promoting to
  the stored value via a post-mount `useEffect` after hydration. The
  visible-text nodes the React reconciler compares (switcher label,
  `sr-only` announcement, `aria-label`) now match server → client.
  Stored preferences still apply within one render tick of mount;
  `<ThemeScript>` continues to set `data-theme` / `data-mode` /
  `data-density` on `<html>` before React mounts to suppress the
  1-frame visual flicker. (#TBD)
- **Persist effect first-mount guard** — a `useRef`-based skip-first
  flag prevents the persist effect from writing the SSR-safe defaults
  to `localStorage` between mount and the post-mount hydration
  setState. Previously, the brief window between commit and the
  hydration effect could clobber the user's stored preference if the
  page closed mid-render. After the first call, every subsequent
  change (user-driven OR hydration-promoted) persists normally. (#TBD)

### Added

- **`<ThemeScript defaultDensity>` prop** — the inline `<script>`
  bootstrap now also sets `data-density` on `<html>` from
  `localStorage.getItem(":density")` (or `defaultDensity`, default
  `"comfortable"`) so density-driven layouts have zero FOUC at first
  paint. Mirrors `ThemeProvider`'s `defaultDensity`. (#TBD)

### Notes

- Pattern mirrors `next-themes` (Vercel), `MantineProvider`, and
  shadcn/ui's theme scaffold. The 1-frame state-promotion delay is the
  React-canonical price for SSR-safe client-only state. `<ThemeScript>`
  pre-paints the `<html>` attributes so the visible layer doesn't
  flicker.
- Two new unit tests guard the regression:
  - `does NOT write to localStorage on first mount when nothing changes
(persist gate)` — verifies the skip-first guard.
  - `writes to localStorage AFTER a user-driven change (persist fires
post-hydration)` — verifies the gate releases after the first call.
- Existing `reads initial theme name from localStorage` and `reads
initial mode from localStorage` tests continue to pass because
  testing-library's `render()` flushes effects synchronously inside
  `act()`, so by the assertion phase the post-mount hydration effect
  has already promoted the stored value.

## [0.6.2-next.0] - 2026-05-23

Patch — restore `cursor: pointer` on interactive buttons. Tailwind v4
intentionally dropped the v3 preflight rule
(https://tailwindcss.com/docs/upgrade-guide#default-button-cursor) so
every `<button>` rendered by `Sidebar.Item`, `QuickActionChips`,
`ChatComposer`, `ContextWindowBar`, `ToolCallCard`, `AgentProfile`,
`CommandPalette`, etc. was showing the default arrow cursor instead of
the pointing hand. Visual regression observed in LoopZero
`examples/full-stack-agent` against `loopzero-ui@0.6.1-next.0`.

### Fixed

- **Tailwind v4 preflight regression on `<button>` cursor** — restored
  the v3 `button { cursor: pointer }` behavior via TWO defenses:
  1. `<Button>` primitive (`src/components/primitives/button/button.tsx`)
     gains `cursor-pointer disabled:cursor-default
aria-disabled:cursor-default` in its CVA base — explicit per
     Tailwind v4 spec intent.
  2. `dist/styles.css` `@layer base` adds a scoped preflight rule:
     ```css
     button:not(:disabled):not([aria-disabled="true"]),
     [role="button"]:not([aria-disabled="true"]) {
       cursor: pointer;
     }
     ```
     This covers every native `<button>` the library composites render
     directly (50+ across `Sidebar.Item`, `QuickActionChips`,
     `ChatComposer`, `ToolCallCard`, `CommandPalette`, …) without
     touching their per-component className strings. Disabled and
     `aria-disabled="true"` paths keep `cursor: default` per
     accessibility convention. (#TBD)

The fix is opt-in by consumer choice — they imported
`loopzero-ui/styles.css`. Tailwind v4's global preflight remains
untouched; only this stylesheet's `@layer base` adds the rule. (#TBD)

### Notes

- Verification recipe (matches the LoopZero reproduction):
  ```bash
  # Browser test:
  # 1. cd loopzero/examples/full-stack-agent && pnpm dev
  # 2. Hover any Sidebar.Item → cursor MUST visibly change to the
  #    pointing-hand icon (not the default arrow).
  #
  # CSS grep test:
  grep -c "button:not(:disabled)" node_modules/loopzero-ui/dist/styles.css
  # MUST return >= 1 (pre-fix: 0)
  ```

## [0.6.1-next.0] - 2026-05-23

Patch — pre-compile utility CSS at library build time so consumers see
every hover / focus / active / data-state variant the library uses,
regardless of package-manager layout. Fixes a critical regression where
the entire library rendered flat under pnpm.

### Fixed

- **pnpm symlink + Tailwind v4 `@source` bug** — Tailwind v4's
  `tinyglobby`-based scanner does **not** follow symbolic links. Under a
  pnpm install, `node_modules/loopzero-ui` is a symlink to a deep
  `node_modules/.pnpm/loopzero-ui@…/node_modules/loopzero-ui` directory,
  and the consumer-side pattern
  `@source "node_modules/loopzero-ui/dist/**/*.{js,mjs,cjs}"` (the one
  the `vite-plugin` previously emitted via the
  `virtual:loopzero-ui/library-sources.css` virtual module) expanded to
  **zero** matches. Every `hover:bg-muted`, `hover:text-foreground`,
  `data-[state=active]:…` variant the library's 79 primitives + 41
  composites use was therefore never emitted into the consumer's CSS,
  and components rendered flat (no hover feedback, no focus rings, no
  active-tab highlight). The bug affected every modern Node toolchain
  that uses pnpm — Vite ecosystem default, Bun, recent Turborepo
  templates. (#TBD)

### Added

- **`dist/components.css` (NEW)** — pre-compiled utility CSS file
  containing the materialized rules for every Tailwind class the
  library's components reference. Generated at library build time by
  `scripts/build-precompiled-css.ts`, which runs `@tailwindcss/cli@^4`
  against `src/styles/components-entry.css` (a curated entry that
  imports `tailwindcss`, the existing `tokens.css` and `tokens-v4.css`
  `@theme` namespace, and declares `@source` globs against the library's
  own `src/` — not `node_modules/`). Size: ~88 KB unminified, ~14 KB
  gzipped. This is the canonical Tailwind v4 library pattern used by
  Radix UI Themes, shadcn/ui pre-compiled, and Mantine v7. (#TBD)
- **`dist/styles.css` chains `@import "./components.css"`** at the end,
  so a single `@import "loopzero-ui/styles.css"` in the consumer's CSS
  now transitively pulls in every utility the library uses — zero
  filesystem scanning required. Consumer-side `@theme` overrides still
  win via the runtime CSS-var cascade (every utility resolves
  `var(--color-*)` at paint time, not at compile time). (#TBD)
- **`scripts/dogfood-precompiled-utilities.ts`** — 25 contract checks
  asserting `dist/components.css` ships the required variants
  (`hover:bg-muted`, `hover:text-foreground`, `hover:bg-secondary`,
  `hover:shadow-md`, `hover:underline`, `focus-visible:outline`, every
  base color/typescale token, the radii). Integrated to
  `pnpm quality:gates` so the regression cannot reach npm again. (#TBD)
- **`@tailwindcss/cli@^4`** added as a devDependency — required for the
  pre-compile pass at library build time. Consumers do NOT need it; the
  utility rules ship as static CSS bytes. (#TBD)

### Changed

- **`loopzero-ui/vite-plugin` virtual module** — the
  `virtual:loopzero-ui/library-sources.css` module no longer emits the
  broken `@source "node_modules/loopzero-ui/..."` default globs. It is
  retained for backwards compatibility (LoopZero's earlier integration
  code may still resolve it) but now emits only an explanatory comment
  block when no `contentExtra` option is passed. The plugin's primary
  job remains chaining `@tailwindcss/vite` for the consumer's own
  Tailwind v4 build. (#TBD)

### Notes

- Adopted from the canonical Tailwind v4 library pattern documented at
  https://tailwindcss.com/docs/upgrade-guide. Reference implementations
  studied: Radix UI Themes
  (`packages/radix-ui-themes/scripts/build.mjs`), shadcn/ui pre-compiled
  starter, Mantine v7.
- Verification recipe matching LoopZero's reproduction script:
  ```bash
  grep -c "\.hover\\:bg-muted" node_modules/.pnpm/loopzero-ui@*/node_modules/loopzero-ui/dist/components.css
  # MUST return >= 1 (pre-fix: 0)
  ```

## [0.6.0-next.0] - 2026-05-23

Minor — `<ChatMessage>` rewritten on top of the Vercel AI SDK `UIMessage`
shape with full markdown rendering, syntax-highlighted code blocks, math,
mermaid diagrams, tool calls, reasoning panels, file/source citations,
branching navigation, and a streaming-safe markdown preprocess.

### Added

- **`<ChatMessage>` v2 (RFC 0009)** — promoted from primitive to composite
  (`src/components/composites/chat-message/`). Two consumption shapes:
  (a) convenience `<ChatMessage message={uiMessage} />` auto-dispatches
  every part to its built-in renderer; (b) composable
  `<ChatMessage.Root from="assistant"><ChatMessage.Content>…</…></…>` for
  full control. Forks structural shell from `vercel/ai-elements`
  (Apache-2.0, see `NOTICE`). Renders 11 part types:
  `text`, `reasoning`, `tool-${name}`, `dynamic-tool`, `file`,
  `reasoning-file`, `source-url`, `source-document`, `step-start`,
  `custom`, `data-${name}`. (#TBD)
- **Branching navigation** — `<ChatMessageBranch>` + content / selector /
  previous / next / page sub-components for cycling through alternate
  responses on a single turn. (#TBD)
- **Markdown engine (`src/lib/markdown/`)** — `parseMarkdownToReact()` +
  `parseMarkdownToReactSafe()` build a mdast → hast → React pipeline
  via the existing optional peer-deps (`mdast-util-from-markdown`,
  `mdast-util-gfm`, `mdast-util-to-hast`, `hast-util-sanitize`,
  `hast-util-to-jsx-runtime`). Sanitize schema allows
  `language-*` classes on `<code>`/`<pre>` so syntax highlight survives.
  GFM tables, task lists, strikethrough, autolinks all render. (#TBD)
- **Streaming-safe preprocessor** — `preprocessStreaming()` auto-closes
  trailing `**bold`, `_italic`, `` `code ``, `[link](url`, `$math$`,
  `$$blockmath$$`, and ` ```fence ` so token-by-token streaming output
  never flashes raw markdown chars. Re-implemented (NOT
  `streamdown`-dep) so we don't take a runtime dependency on a Vercel
  package we compete with. (#TBD)
- **`<CodeBlock>` + `<InlineCode>` (`src/lib/markdown/`)** — fenced code
  ships Shiki SSR-friendly highlight (lazy `import("shiki")` — peer-dep
  optional, graceful plain-`<pre>` fallback), language label header,
  Copy → Check 2s button per `shadcn.io` AI code-block pattern. Inline
  `<code>` is styled distinct from blocks. (#TBD)
- **`<MathInline>` + `<MathBlock>`** — lazy-load KaTeX, render to safe
  HTML, fall back to `<code>` / `<pre>` plain when peer-dep missing. (#TBD)
- **`<MermaidDiagram>`** — lazy-load Mermaid with `securityLevel:
"strict"`, render to SVG. Failed parse or missing peer falls back to
  a labeled `<pre>` block. (#TBD)
- **11 Vercel-compat UIMessagePart types** + 10 type guards in
  `src/types/chat.ts` (`UIMessage`, `UIMessagePart`, `TextUIPart`,
  `ReasoningUIPart`, `ToolUIPart`, `DataUIPart`, `FileUIPart`,
  `ReasoningFileUIPart`, `SourceUrlUIPart`, `SourceDocumentUIPart`,
  `StepStartUIPart`, `CustomContentUIPart`, `ProviderMetadata`,
  `ToolInvocationState`, `MessageRole`). Field-for-field compatible
  with `useChat()` from `@ai-sdk/react` — zero-adapter interop. (#TBD)

### Changed

- **Taxonomy**: `ChatMessage` moves from `primitives/` → `composites/`.
  Composite layer is the correct home — internal deps on `<Button>`,
  native `<details>`, our `<Card>` patterns. README catalog counts
  adjust automatically via the structure gate (`pnpm sync:readme`). (#TBD)
- **`registry/chat-message.json`** — descriptor now lists 12 source
  files + 6 lib files, declares `lucide-react` + `safe-href` + `button`
  registry-deps. (#TBD)

### Breaking changes

- **`Message` type removed.** `import type { Message } from "loopzero-ui"`
  now fails — use `UIMessage` instead. TypeScript will hint
  `Did you mean 'UIMessage'?`.
- **`message.content` removed.** Replace every callsite:

  ```diff
  - { id, role: "user", content: "hello", timestamp: "10:00" }
  + { id, role: "user", parts: [{ type: "text", text: "hello" }] }
  ```

  Internal callsites already migrated: `agent-stream`,
  `chat-thread.stories`, `loopcode-shell.data`, `task-running.stories`,
  `task-starting.stories`, `task-completed.stories`. For mockup data
  with arbitrary JSX content, use the composable form:

  ```tsx
  <ChatMessage.Root from="assistant">
    <ChatMessage.Content variant="contained">
      <div>any JSX here</div>
    </ChatMessage.Content>
  </ChatMessage.Root>
  ```

- **`message.model` / `message.timestamp` no longer rendered** by
  `<ChatMessage>` — fold them into custom UI under the message body, or
  attach via `metadata?: unknown` (consumer-typed) and read from there.
- **`./components/primitives/chat-message/`** deleted. Imports must move
  to `./components/composites/chat-message/` (the public `loopzero-ui`
  barrel handles this; only relative imports inside the repo need
  updating).

### Notes

- **License attribution**: a `NOTICE` file ships at the package root
  with Apache-2.0 attribution to `vercel/ai-elements` for the
  structural-shell components forked, and to `vercel/ai` for the
  `UIMessage` shape mirrored. Both upstream and LoopZeroUI are Apache-2.0
  — compatible.
- **Reference clones** of `vercel/ai-elements` and `vercel/ai` live in
  `referencia/` (read-only). Not shipped in the npm tarball (excluded
  via the `files` field).

## [0.5.1-next.0] - 2026-05-22

Patch — RFC 0008 follow-up. The 0.5.0-next.0 release declared `tailwindcss@^4`
as a peer dependency and shipped the `./vite-plugin` + `./preset` subpaths,
but the actual CSS / token / preset artifacts inside the tarball were still
Tailwind v3 internally. Result: every LoopZero consumer of 0.5.0-next.0 booted
with unstyled UI in dev and production — `bg-primary`, `text-muted-foreground`,
`border-border`, `text-body-sm`, etc. emitted as className strings with no
matching CSS rule.

This release rewrites the three v3-shaped artifacts to v4-native syntax and
ships a fixture-backed real-build dogfood so the regression cannot recur.

### Changed

- **`dist/styles.css` is now Tailwind v4 native.** Uses `@import "tailwindcss"`
  (replaces the v3 `@tailwind base; @tailwind components; @tailwind utilities;`
  trio that Tailwind v4 emits as literal strings, with zero utility generation).
  Imports `tokens.css` (runtime cascade) AND `tokens-v4.css` (`@theme` namespace)
  so consumers' Tailwind v4 build resolves both layers correctly. Same
  `@layer base` content (border-color, body font, focus ring, scrollbar
  styling) as before. (#TBD)
- **`./preset` subpath is now a CSS file.** Tailwind v4 dropped the v3 JS
  preset format — `theme.extend.colors.{name}` declarations are a no-op for
  v4. The new `dist/preset.css` simply chains `@import "./tokens.css"` and
  `@import "./tokens-v4.css"` so consumers can `@import "loopzero-ui/preset.css"`
  from their own Tailwind v4 entry CSS. (#TBD)

### Added

- **`loopzero-ui/tokens-v4.css` (NEW)** — `@theme {}` block declaring 28
  `--color-*` aliases (full color set), 14 `--text-*` typescale tiers
  (Violet Forge — `--text-display-2xl` through `--text-code-sm` with companion
  `--*--line-height`, `--*--letter-spacing`, `--*--font-weight`), 3 `--font-*`
  family tokens, 7 `--radius-*` tiers, 5 `--shadow-*` levels, 3 `--ease-*`
  timings, and 2 `--animate-*` keyframe-bound utilities. Every color alias
  uses `hsl(var(--*))` indirection so `<ThemeProvider>`'s runtime
  `[data-theme]` cascade keeps working — switching themes still recolors
  every utility. (#TBD)
- **`loopzero-ui/styles-v3-legacy.css` (NEW)** — the previous v3-shaped
  `@tailwind base/components/utilities` entry. Pinned consumers on
  `tailwindcss@^3` who still want a prebuilt stylesheet can import this
  subpath. New code SHOULD use `loopzero-ui/styles.css` (v4) instead.
- **`loopzero-ui/preset-v3-legacy` (NEW)** — the v3 JS `Partial<Config>`
  preset that previously lived at `./preset`. Renamed so the canonical
  `./preset` subpath can host the v4 CSS preset. v3 consumers update
  imports from `loopzero-ui/preset` to `loopzero-ui/preset-v3-legacy`.
- **Dogfood scripts** — `pnpm dogfood:v4-zero-config` (shape check, runs in
  `quality:gates`) and `pnpm dogfood:v4-real-build` (end-to-end: packs the
  tarball, installs in a tmp project alongside `@tailwindcss/cli@^4`, runs
  Tailwind v4 against `tests/fixtures/v4-zero-config/`, and grep-asserts the
  expected utility classes appear in the emitted CSS — 12 assertions). The
  real-build dogfood is opt-in (slow, requires network) but catches any
  future regression where v3-shaped artifacts get shipped under a v4 peer
  declaration. (#TBD)

### Notes

- **Breaking for any 0.5.0-next.0 consumer.** The `./preset` subpath changed
  from JS (`Partial<Config>` default-export) to CSS file. Code importing
  `import preset from "loopzero-ui/preset"` will break and must migrate to
  `@import "loopzero-ui/preset.css"` in an entry CSS. Blast radius: LoopZero
  (already reverted away from 0.5.x by the time this fix shipped) plus any
  community consumer that adopted 0.5.0-next.0 in the same day — likely zero.
- The runtime indirection via `hsl(var(--*))` aliases keeps `<ThemeProvider>`
  and every built-in theme (`violet-forge`, `dracula`, `vercel-mono`, etc.)
  working with zero changes — the v4 utilities transparently follow the v3
  cascade.

## [0.5.0-next.0] - 2026-05-22

Minor bump — public API gains two subpath exports (`./vite-plugin` and
`./preset`) so the LoopZero framework's `integrateUseLoopZeroUI()` can
auto-wire Tailwind v4 for consumers with zero further configuration.
Zero visual break and no runtime behavior change for existing consumers.

### Added

- **`loopzero-ui/vite-plugin` (NEW, RFC 0008)** — Default-export factory
  returning one Vite `Plugin`. The plugin's `config()` hook
  dynamic-imports `@tailwindcss/vite` v4 and chains it into the
  consumer's plugin array when resolvable, and degrades to `console.warn`
  - CSS-only mode (via the pre-built `loopzero-ui/styles.css` subpath)
    when the peer is not installed. A virtual module
    `virtual:loopzero-ui/library-sources.css` provides the `@source`
    directive covering `node_modules/loopzero-ui/dist/**/*.{js,mjs,cjs}`
    so Tailwind scans the library's published JS for utilities. Plugin
    name slug: `loopzero-ui/vite-plugin`. Options: `tailwind?: boolean`
    (default `true`), `contentExtra?: string[]` (extra `@source` globs).
    (#TBD)
- **`loopzero-ui/preset` (NEW, RFC 0008)** — Default-export Tailwind v4
  `Partial<Config>` mirroring the design tokens in `tokens.css`
  (colors via `hsl(var(--x) / <alpha-value>)`, font families, the
  Violet Forge typescale, radii, shadows, animations, motion timing)
  with `content` paths covering `./node_modules/loopzero-ui/dist/**` and
  the `tailwindcss-animate` plugin. Consumer usage:
  `import preset from "loopzero-ui/preset"; export default { presets: [preset] }`.
  Internally delegates to the existing `src/styles/tailwind-preset.ts` —
  the v3 shadcn-registry preset and the v4 import preset stay
  byte-for-byte aligned and impossible to drift. (#TBD)
- **`@tailwindcss/vite ^4`, `tailwindcss ^4`, `vite ^6 || ^7` peer-deps
  (all optional)** — added to `peerDependenciesMeta` so consumers
  importing `loopzero-ui` standalone (no framework) are not forced into
  Tailwind v4. Required only when consuming via LoopZero's auto-wire path
  or the new `./vite-plugin` subpath. (#TBD)

### Notes

- Existing `tailwindcss@^3` consumers continue to work via the shadcn
  registry preset (`registry/r/tailwind-preset.json`) and the prebuilt
  `loopzero-ui/styles.css`. The new subpaths are additive — they do not
  break v3-based setups.
- The `vite-plugin` returns ONE `Plugin` object (not `Plugin[]`) per the
  cross-repo contract with LoopZero's `integrateUseLoopZeroUI()`. The chain
  to `@tailwindcss/vite` happens via the `config()` hook's `plugins`
  field — Vite 5+ tightened the TypeScript signature, the runtime still
  merges plugins as expected.

## [0.4.0-next.0] - 2026-05-22

Minor bump — public API gains 7 new theme exports. Zero visual break for
consumers in 0.3.x (default theme remains `violet-forge`).

### Added

- **7 new built-in themes (2026-05-22, RFC 0007)** — `vercelMono`, `githubDark`, `dracula`, `oneDark`, `anthropicStyle`, `openaiStyle`, `linearGlass`. `builtinThemes` grows from 3 to 10 entries. Each ships light + dark mode. Derivative slugs from brand names use suffixes (`-mono`, `-style`, `-glass`) and descriptions include "Inspired by, not affiliated with [Company]" per D1.1 ADR (trademark protection / no false-affiliation). Canonical OSS themes (Dracula, One Dark, GitHub Dark) keep their reusable names. Bundle delta: ~60 KB CSS injection if consumer passes `builtinThemes` (alternative: `themes={[violetForge, dracula]}` for ~12 KB). (#TBD)
- **`validateThemeContrast` quality gate (2026-05-22)** — Pure-JS WCAG 2.1 contrast validator in `scripts/lib/wcag-contrast.ts` + gate in `validate-quality-gates.ts`. Iterates 10 themes × 2 modes × 4 high-stakes pairs, enforces 4.5:1 (body) and 3:1 (large/button) thresholds. Runs <50ms. Caught 14 pre-existing AA failures in `violet-forge`, `classic-paper`, `aurora-terminal` accent contrast; `classic-paper` accent darkened from `37 92% 50%` → `37 92% 40%` and `openai-style` dark primary darkened from `155 78% 43%` → `155 78% 30%` to satisfy the gate. (#TBD)
- **`scripts/lib/wcag-contrast.ts` + `.test.ts` (NEW)** — Pure functions `parseHsl`, `hslToLuminance`, `contrastRatio`. 9 tests cover edge cases (achromatic, hue overflow, percent stripping — EC-3). (#TBD)

## [0.3.0-next.0] - 2026-05-22

Minor bump — visual defaults realigned to FAANG-modern density baseline
(shadcn / Linear / Vercel / Stripe). Public API unchanged; no type/prop
signatures touched. Every consumer in 0.2.x will see tighter form controls,
smaller body text, and a less-padded Card after upgrading.

### Migration from 0.2.x

If you depended on the prior visual defaults (Button 40px, Card 24px
padding, body-md 15px), you have two options:

1. **Per-component** — pass explicit `size="lg"` to Button/Input/Select/
   Textarea/Card. These render the prior dimensions.
2. **Global override** — set `<ThemeProvider defaultDensity="spacious">`
   at the app root. All form controls bump to 44px globally.

No code change required if you accept the new defaults. Type-only
exports added: `Density`, `DensityContextValue`.

### Added

- **`useDensity()` hook + `data-density` attribute (2026-05-22, RFC 0006)** — Global density override without rewriting `size` props per call site. Three tiers: `compact` (32px), `comfortable` (36px, default), `spacious` (44px). `<ThemeProvider defaultDensity="compact">` at the app root flips the entire surface. Persisted to localStorage. **EC-1 fix**: density implemented via CSS variables on `:root` (`--loopscale-control-h`, `--loopscale-control-px`) injected by ThemeProvider, not Tailwind class modifiers. Only the `md` cva variant reads the var; `sm` and `lg` stay hardcoded so explicit `size` prop always overrides density. (#TBD)
- **`docs/design-system.md > Density policy` section** — declares default heights per component + WCAG 2.5.8 AA tap-target policy + density override patterns. Closes the style-guide gap (previously implicit in source). (#TBD)
- **`playground/density-demo.tsx`** — live preview with 3-way density toggle. Mount via `?view=density` in the Vite playground. (#TBD)

### Changed (BREAKING visual default, not API)

- **Form-control `md` defaults: 40px → 36px** (FAANG-tier modern density). Affects `Button`, `Input`, `Select.Trigger`, `Textarea`. `sm` stays 32px, `lg` recalibrated to 44px. (#TBD)
- **`body-md` typescale: 15px → 14px** (shadcn / Vercel Geist / Linear standard). `body-sm` recalibrated 14px → 13px to preserve a distinct tier. `validateDesignSystemFidelity` gate updated atomically with `tailwind-preset.ts`. (#TBD)
- **Card `md` padding: 24px → 20px** (`p-6` → `p-5`). `sm` unchanged (`p-3`); `lg` recalibrated 28px → 24px (`p-7` → `p-6`). (#TBD)
- **Bundle baseline rebased** for the new defaults (~+700 bytes total — CSS-var class strings + Density type union). Engines (whiteboard / slide / slide-deck) untouched. (#TBD)

## [0.2.0-next.0] - 2026-05-20

Minor bump (not patch) because public API surface grew: new `defineTheme` /
`hex` / `rgb` exports plus `size` prop standardized across 9 primitives.
All additions are backwards-compatible — `defaultVariants.size = "md"`
preserves rendered markup for callers that don't pass `size`.

### Added

- **`defineTheme(partial)` + `hex()` / `rgb()` helpers (2026-05-20, theming-and-sizes plan, Phase 2)** — Reduce the friction of creating a custom theme from "58 required color keys" to "override only what changes". `defineTheme({ name, light: { primary: hex('#FF5722') } })` merges partial overrides into `violetForge` and returns a complete `Theme`. `hex('#7C3AED')` and `rgb(124, 58, 237)` return an HSL string-tuple (`"262 83% 58%"`), drop-in compatible with `ColorScale`. Supports short hex (#abc), 8-char alpha (alpha discarded), case-insensitive. **EC-3** (last-writer-wins): passing `defineTheme({ name: 'violet-forge', ... })` overrides the built-in, behavior documented in a test. **EC-4** (case-insensitive) and **EC-5** (4-char alpha) covered by tests. **EC-7** (override only light/dark): a JSDoc note reminds the consumer that if a mode is omitted, it inherits violetForge, which may produce intentional visual inconsistency. Drop-in: `<ThemeProvider themes={[defineTheme({ name: 'corp' })]}>` works with no change to the provider. (#TBD)
- **9 primitives expose `size` prop (2026-05-20, theming-and-sizes plan, Phase 1)** — `Input`, `Badge`, `Toast`, `Checkbox`, `Switch`, `Card`, `FormField`, `Textarea`, `Select.Trigger` now accept `size?: 'sm' | 'md' | 'lg'` (default `md`, backwards compatibility preserved). The `Card` and `FormField` compounds propagate size via React Context to their subparts. **EC-1**: `Input` uses `Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>` in its extends to avoid a conflict with the native HTML attribute (`size: number` = text-input columns); type-test guaranteed via `@ts-expect-error`. **EC-2**: `Select.Trigger` confirmed as a Radix button (no `SelectHTMLAttributes` conflict). Card/FormField subparts do not accept their own `size`; use `className` for per-subpart tweaks (EC-8 documented in JSDoc). (#TBD)
- **`cn()` teaches tailwind-merge about the Violet Forge typescale (2026-05-20)** — `src/lib/cn.ts` replaces direct `twMerge` with `extendTailwindMerge`, declaring the `font-size` classGroup with the 16 typescale tokens (`display-2xl`/`display-xl`/`headline`/`title-lg`/`body-md`/`label-caps`/`code-md`/etc.). Without this extension, classes like `text-label` (font-size) and `text-accent` (color) both collapsed into the same `text-*` group, and the last one won, breaking size+color in CVA variants. (#TBD)
- **Registry descriptors for the engine surface (2026-05-19)** — Seven new shadcn-compatible registry items so `docs.getloopscale.com/loopzeroui` and the `npx shadcn add` flow can deliver the engines as copy-paste components: `whiteboard` (14 files under `components/ui/whiteboard/`), `slide` (16 files under `components/ui/slide/`, including 3 CSS theme files), `slide-deck` (19 files under `components/blocks/slide-deck/`), and four Tier 2 plugins — `slide-plugin-shiki`, `slide-plugin-math`, `slide-plugin-mermaid`, `slide-plugin-emoji` — each shipping its own subpath under `components/ui/slide/plugins/<name>/`. Cross-item references resolved via `registryDependencies` (each plugin + slide-deck depend on `slide`). Honest install: dependencies arrays list every static or dynamic peer-dep a copy-paste consumer needs (`roughjs`, `perfect-freehand`, `zod` for whiteboard; the full markdown / mdast / hast stack for slide; `shiki` / `katex` / `mermaid` per plugin). Total: 121 registry items (was 114). (#TBD)
- **`scripts/build-registry.ts` strips source ESM extensions on external imports** — `rewriteRegistryImports` now drops `.js` / `.jsx` / `.ts` / `.tsx` from non-relative specifiers (e.g. `roughjs/bin/generator.js` → `roughjs/bin/generator`). Previously only relative imports were normalized; engines that import third-party submodules with the explicit ESM extension (whiteboard does this for `roughjs/bin/*`) would fail `validate-registry`'s `consumer-unsafe extension` gate. Limited to known source extensions so basenames that happen to end in `.js` inside URLs are untouched. (#TBD)
- **`scripts/validate-quality-gates.ts > validateRegistryStoriesAndTests` is entry-aware** — When a descriptor lists multiple files (engines like whiteboard / slide / slide-deck), the gate now only checks `<descriptor.name>.test.tsx` / `.stories.tsx` next to the entry file (`<name>.tsx` or `<name>.ts`), not every internal module. Internal helpers carry their own focused tests but don't need a story sibling. Single-file registry items are unaffected. (#TBD)

## [0.1.0-next.1] - 2026-05-19

### Added

- **Slide rich content — Tier 1 baked-in + Tier 2 plugin system (2026-05-19, RFC 0004)** — Extends `<Slide>` (RFC 0002) and `<SlideDeck>` (RFC 0003) with PowerPoint-level rich content without reinventing parsers. **Tier 1 (zero new peer-deps):** (a) GFM alerts `> [!NOTE/TIP/IMPORTANT/WARNING/CAUTION]` detected in an mdast post-process (alerts.ts) → `<aside class="loopzero-slide-alert" data-loopzero-slide-alert-type>` themed in both themes (default + violet-forge); (b) 7 layouts via the `layout` frontmatter (`default`, `title`, `two-column`, `image-right`, `image-left`, `code-output`, `section`) as CSS grid templates (themes/layouts.css imported by both themes); (c) backgroundImage + backgroundGradient with `sanitizeBgUrl` rejecting `javascript:`/`vbscript:`/ALL data: URLs (EC-7), capped at 500_000 chars; (d) Marpit `![bg](url)` syntax extracted in an mdast walker → `ParsedSlide.extractedBackground = { url, modifier }` (D18/EC-5), sanitized before storing with the `MARPIT_BG_UNSAFE_URL` fallback, modifier-aware (`cover`/`fit`/`left`/`right`); (e) header/footer/paginate overlays via frontmatter (plain text ≤200 chars each), CSS absolute positioned. **Tier 2 (opt-in plugin system):** plugin architecture with `<Slide plugins={SlidePlugin[]}>` and a `<SlideDeck plugins>` relay to each inner slide. `SlidePlugin` shape: `{ name, mdastTransform?, hastTransform?, components?, sanitizeSchemaExtension? }` with D16 error isolation (each call in try/catch, throws aggregated into `errors[]` with `code: "PLUGIN_ERROR"`; the pipeline **never** propagates an exception) and D17 sanitize-schema merge (extensions unioned with defaultSchema + Tier 1 baseline). Four plugins shipped in sub-subpaths `loopzero-ui/slide/plugins/{shiki,math,mermaid,emoji}`: **shikiPlugin** (peer-dep `shiki`; lazy + singleton highlighter; pre-renders `<pre><code class="language-XXX">` into dual-theme themed HTML with sanitize ext `<span> style/className`); **mathPlugin** (peer-deps `katex` + `hast-util-from-html`; replaces `$inline$` + `$$block$$` with KaTeX displayMode/inline; skips `<code>`/`<pre>`; sanitize ext with the full list of ≥30 MathML tags (`math`, `mfrac`, `msqrt`, `msup`, `msub`, `msubsup`, `munder`, `mover`, `mtable`, `mtr`, `mtd`, `mphantom`, `mstyle`, `annotation`, etc.), EC-4); **mermaidPlugin** (peer-dep `mermaid`; converts `<pre><code class="language-mermaid">` into `<loopzero-mermaid source>` with a React `<MermaidDiagram>` that lazy-imports mermaid and injects SVG via innerHTML; SSR placeholder distinguishable from an error with `role="img"` + source code preserved, EC-10; sanitize ext with ≥30 SVG tags (`svg`, `g`, `path`, `rect`, `circle`, `text`, `marker`, `foreignObject`, etc.), EC-4); **emojiPlugin** (zero runtime peer-deps, uses `unist-util-visit-parents` already in the stack; 100 embedded Unicode shortcodes; **EC-6: ancestor check** via `isInsideCodeOrPre` skips replacement inside `<code>`/`<pre>` to preserve Python type hints / YAML keys / Ruby symbols). Pipeline order: `validateSlide → parseBody → detectAlerts (Tier 1) → extractMarpitBackgrounds (Tier 1) → plugin.mdastTransform[] → mdastToHast → plugin.hastTransform[] → sanitize(defaultSchema + extensions) → hastToReact (consumer + plugin components)`. Bundle isolation invariant preserved: barrel `dist/index.js` **unchanged**; each plugin is its own tsup entry with externalized peer-deps. `scripts/sync-exports.ts` gains 4 entries in `ISOLATED_SUBPATHS`. `package.json` gains 9 optional peer-deps (`shiki`, `katex`, `mermaid`, `micromark-extension-math`, `mdast-util-math`, `hast-util-from-html`, `unist-util-visit`, `unist-util-visit-parents`). RFC `docs/rfcs/0004-slide-rich-content.md` status `Implemented`. **128 new tests** spread across 13 phases (T0.1 plugin contract: 13 tests; T0.2 parseSlide integration: 11 tests; T1.1 alerts: 8 tests; T2/T3/T5 schema: 25 tests; T4.1 Marpit bg: 9 tests; T6.1 Shiki: 6 tests; T7.1 Math: 7 tests; T8.1 Mermaid: 7 tests; T9.1 Emoji: 10 tests; Slide component: 32 tests). Total suite: 1174 green tests. New error codes: `PLUGIN_ERROR`, `PLUGIN_PEER_DEP_MISSING`, `MARPIT_BG_UNSAFE_URL`. (#TBD)
- **SlideDeck composite engine — multi-slide deck w/ navigation, presenter, fullscreen, PDF (2026-05-19)** — `loopzero-ui/slide-deck` now orchestrates N `<Slide>` primitives with full navigation: keyboard (←/→/Space/Home/End/Esc/F/N/Ctrl+P, with a guard against inputs/contentEditable), touch swipe (native Pointer Events, multi-touch filtered, clean pointercancel, EC-6/EC-7), bidirectional hash routing (`#/N` 1-based, via `history.replaceState` to avoid a loop, EC-10), SSR-safe lazy initializer (D17/EC-5). Subcomponents in a dot namespace: `<SlideDeck.Slides>` `<SlideDeck.Controls>` `<SlideDeck.ProgressBar>` `<SlideDeck.SlideNumber>` `<SlideDeck.Thumbnails>` (lazy IntersectionObserver + EC-13 fallback) `<SlideDeck.PresenterView>` (inline panel with timer + speaker notes) `<SlideDeck.FullscreenButton>` (cross-browser API + EC-8 iOS guard) `<SlideDeck.PrintButton>` (window.print + `@page` CSS, afterprint cleanup). CSS-only transitions (`none`/`fade`/`slide`) with a 300ms timeout fallback (D16/EC-3) and respect for `prefers-reduced-motion`. Progressive fragments via Marpit-style `*` lists (D12, counted by a regex that avoids false positives on `**bold**` or fenced code). Speaker notes via `<!-- notes: ... -->` HTML comments (D11). Accepts `slides: string | SlideDeckSlide[]` (D4); string split via mdast `thematicBreak`, reusing the Slide D12 algorithm + stripping global frontmatter first (D15/EC-1, avoids a phantom empty slide). `useReducer` state machine with `UPDATE_TOTAL_SLIDES` that clamps `currentIndex` (EC-4). Zero new peer-deps: reuses Slide's 7. Bundle isolated in `dist/slide-deck/index.js` (~48 KB with Slide vendored); main barrel `dist/index.js` **unchanged**. RFC `docs/rfcs/0003-slide-deck.md` status `Implemented`. 160 SlideDeck-specific tests green. Ladle stories: `DefaultDeck`, `WithGfmTable`, `WithSpeakerNotes`, `WithFragments`, `WithFadeTransition`, `WithSlideTransition`, `HashRouting`, `HeadlessLayout`, `WithThumbnails`, `PresenterModeOn`, `LargeDeck` (50 slides), `EmptyDeck`, `SingleSlideDeck`, `ControlledNavigation`. (#TBD)
- **Slide engine — functional view-only primitive (2026-05-19)** — `loopzero-ui/slide` now renders markdown + YAML frontmatter as a themed surface with a fixed logical canvas (default 16:9 → 1280×720), mirroring the isolated bundle pattern delivered by Whiteboard. Pipeline: `validateSlide` (async, D11) → `parseBody` (micromark + GFM) → `mdastToHast` (`allowDangerousHtml: false`) → `sanitizeHast` (`defaultSchema` with no extensions, D8, with a tag-count diff that emits `BANNED_TAG`, D13) → `hastToReact` (real React VDOM via `hast-util-to-jsx-runtime`, D9, **no `dangerouslySetInnerHTML`**). Single YAML frontmatter (no Marpit HTML comment syntax, D4), validated with Zod `.strict()` (4 accepted keys: `theme`, `lang`, `color`, `backgroundColor`). Multi-slide input (top-level `---` detected via mdast `thematicBreak`, D12, no false positive in fenced code blocks) emits `MULTIPLE_SLIDES` and renders only the first slide. Input guards (D14): BOM strip, invalid `aspectRatio` → 16:9 fallback + `INVALID_ASPECT_RATIO`, raw frontmatter > 10 KB → `FRONTMATTER_TOO_LARGE`. Container fit (D7) via the `useSlideFit` hook (Reveal.js algorithm: `scale = clamp(min(W/cw, H/ch), minScale, maxScale)` in a `ResizeObserver` callback). Two built-in themes (`default`, `violet-forge`) via `--loopzero-slide-*` CSS variables layered over Violet Forge tokens, with `light-dark()` for automatic dark mode. A11y: `<section role="region" aria-roledescription="slide" aria-label>`. Race-resistant re-parse via a `versionRef` counter (EC-7). 7 markdown peer-deps are **optional**: `mdast-util-from-markdown`, `mdast-util-gfm`, `micromark-extension-gfm`, `mdast-util-to-hast`, `hast-util-sanitize`, `hast-util-to-jsx-runtime`, `yaml`. Bundle isolated in `dist/slide/index.js`; main barrel `dist/index.js` **unchanged**. RFC `docs/rfcs/0002-slide.md` status `Implemented`. 12 Ladle stories: `HappyPath`, `GfmTable`, `WithFrontmatter`, `VioletForgeTheme`, `AspectFourByThree`, `MultiSlideTruncated`, `MalformedFrontmatter`, `BannedScript`, `LongContent`, `CustomComponents`, `SmallContainer`, `LargeContainer`. (#TBD)
- **Whiteboard engine — functional view-only primitive (2026-05-18)** — `loopzero-ui/whiteboard` now renders declarative JSON (`WhiteboardData`) as SVG with an Excalidraw-style hand-drawn look. **Seven** element types supported: `rect`, `ellipse`, `diamond`, `line`, `arrow`, `text`, `freedraw`. **Built-in pan + zoom** via `viewBox` (wheel = zoom-to-cursor, mouse drag = pan, Space = hand mode, pinch touch supported). **The `fitOnLoad` prop** automatically centers the elements in the viewport. Zod schema with sanity clamps (EC-3 `.finite()` rejects NaN/Infinity; EC-4 `.max(20000)` on dimensions; `.max(500)` on labels; `.max(5000)` on text and points/elements). `<Whiteboard>` validates JSON in `useMemo`, fires `onValidationError` in `useEffect` (EC-6, never during render), and falls back to an empty SVG with `data-whiteboard-state="invalid"` when the JSON fails. SSR-safe (`renderToString` produces correct static markup). `roughjs` + `perfect-freehand` are **optional** peer-deps; `zod` goes into regular `dependencies` (EC-5 option A). Bundle isolated in `dist/whiteboard/index.js` (21.53KB ESM); main barrel `dist/index.js` **unchanged** (320.41KB). RFC `docs/rfcs/0001-whiteboard.md` status `Implemented`. 86 Whiteboard-specific tests green + 776 total project tests. Ladle stories: `Empty`, `Flowchart`, `Architecture`, `FreedrawSketch`, `MixedAll`, `InvalidJSON`. (#TBD)
- **`scripts/validate-bundle-size.ts` gains the EC-1 anti-leak gate** — After the size check, it runs `grep` on `dist/index.js` for the strings `roughjs` and `perfect-freehand`; it fails the build if any engine peer-dep shows up in the barrel. Prevents silent regressions where an engine leaks into the main barrel and drags extra KBs to every consumer, even those that only use shadcn primitives. Runtime-metric proof: `grep -c "roughjs\\|perfect-freehand" dist/index.js → 0` confirmed on 2026-05-18. (#TBD)
- **`scripts/sync-exports.ts` gains `ISOLATED_SUBPATHS`** — new array of overrides for subpaths that must point to their own `dist/<engine>/index.js`, not a re-export of the barrel. Detects collisions with auto-scanned subpaths and throws an explicit Error. Supports the per-engine bundle isolation rule declared in `CLAUDE.md > Roadmap`. Covered by the new `scripts/sync-exports.test.ts` (6 tests). (#TBD)
- **`tsup.config.ts` gains multi-entry** — `entry` is now an object with `index` (barrel) + `whiteboard/index` (engine). The external list includes `roughjs`, `/^roughjs\//` and `perfect-freehand` to ensure the engine bundle does not vendor those libs and the barrel does not leak. The build produces `dist/whiteboard/index.{js,d.ts}` next to `dist/index.{js,d.ts}` without affecting the barrel size. (#TBD)
- **`zod@4.4.3` in `dependencies`** + `roughjs ^4.6.0` / `perfect-freehand ^1.2.0` in `peerDependencies` with `peerDependenciesMeta.optional=true` — engine peer-deps are opt-in for a consumer that does not import the subpath; Zod is a regular runtime dep to ensure validation does not crash (decision EC-5 option A documented in `.claude/knowledge-base/reviews/edge-cases/whiteboard-view-primitive-edge-cases-2026-05-18.md`). (#TBD)

- **Roadmap formalized (2026-05-18)** — 4 future engines / composites explicitly in scope: `Whiteboard` (Excalidraw-like primitive), `Slide` (Marp-like primitive), `SlideDeck` (composite that orchestrates `Slide` primitives), `Diagram` (Mermaid-like primitive). Each is Explorer (RFC) status, multi-quarter effort, will land via individual RFCs running the full quality-gate chain. Documented in `README.md` (`## Roadmap`) and `CLAUDE.md` (`## Roadmap (formalized 2026-05-18)`) with rules in force per engine: don't reinvent algorithmic cores (markdown / DSL parsing, graph layout, freedraw rendering use mature OSS deps), bundle isolation via subpath import (not main barrel), YAGNI gate (no engine ships without a documented consumer), Apache-2.0 compatible deps only. No version commitment — not on the 0.1 / 1.0 line.

## [0.1.0-next.0] - 2026-05-16

First public pre-release on npm under the `next` dist-tag. Install with
`pnpm add loopzero-ui@next` (the default `latest` tag is intentionally
unset until 1.0). Highlights from the agent-team-audit-fixes-2026-05-16
remediation sprint:

- New `<LoopZeroUIProvider>` primary entry point (T2.1).
- `<ThemeProvider>` decoupled from `violetForge` (T2.5, **breaking** —
  see migration below).
- CSS injection allowlist + `safeHref` URL guard (T3.2 / T3.3).
- LiveRegionContext universal — eliminates double aria-live
  announcements across 9 components (T4.1, MF-4).
- React 19 compatibility verified in CI (T6.3); `onToggle` clash with
  the new `ToggleEventHandler` resolved in 6 components.
- New composite-to-composite cycle detection gate (re-audit NEW-C).
- happy-dom 16 → 20 (closes CVE-2025-61927 in test env; T3.1).
- Postcss override + tailwindcss-animate moved to deps (T6.1 / T6.4).
- ScrollBar standalone removed in favor of `ScrollArea.Bar` (T7.4).

### Changed (BREAKING, 2026-05-16) — T2.5 ThemeProvider decouple

- **`<ThemeProvider>` now requires the `themes` prop.** Previously, the prop was optional and ThemeProvider auto-included `violet-forge` regardless. Since the source no longer top-level imports `violetForge`, the runtime now throws a helpful error if `themes` is missing or empty. This decouples consumer bundle size from the built-in theme set: consumers passing only custom themes no longer ship `violetForge.ts` (~6 KB savings).
- **Migration**:

  ```tsx
  // Before
  import { ThemeProvider } from "loopzero-ui";
  <ThemeProvider>...</ThemeProvider>;

  // After — option A (recommended for parity with old behavior)
  import { ThemeProvider, builtinThemes } from "loopzero-ui";
  <ThemeProvider themes={builtinThemes}>...</ThemeProvider>;

  // After — option B (new in v0.1.0-next.0)
  import { LoopZeroUIProvider } from "loopzero-ui";
  <LoopZeroUIProvider>...</LoopZeroUIProvider>;
  ```

- **Why this is acceptable pre-1.0**: package is `0.0.0` and never published; first public release will be `0.1.0-next.0`. No external consumers exist yet (validated via `npm view`).

### Added (Agent-team audit fixes, 2026-05-16)

- **`<LoopZeroUIProvider>` (T2.1)** — primary entry point composing `<ThemeProvider>` + `<Toaster>` with sensible defaults (`themes={builtinThemes}`). Recommended for new consumer apps; preserves "works out of the box" DX while keeping explicit primitives (`ThemeProvider`, `Toaster`) available for bespoke setups.
- **`registry/index.json#metadata.requires.tsconfigPathAlias` (T2.3)** — explicit declaration of the `@/` path alias precondition required by the copy-paste install path. New `validateApiCompatibility` gate fails if the field is missing.

### Changed (Agent-team audit fixes, 2026-05-16)

- **`src/index.ts` barrel reorganized (T2.4)** — 8 composites (`SkillsList`, `SkillEditor`, `RuleEditor`, `CronJobsList`, `MCPServerList`, `AgentEditor`, `ApprovalCard`) moved from the `// PRIMITIVES` editorial section to a dedicated subsection under `// COMPOSITES`. No name changes, no type changes, `package.json#exports` unchanged. Quality gate of taxonomy already enforces the rule mechanically; this aligns the human signal.
- **`docs/architecture.md` + `README.md`** — added subsection "Subpath exports — convenience aliases, not code splitting" (T2.2) explaining that all 99 subpath entries resolve to the same `dist/index.js`, tree-shaking is what shrinks bundles, and `tsup splitting: false` is deliberate.
- **`scripts/validate-registry.ts`** — `targetToItemName` reverse map resolves `@/components/ui/<target>` imports to the registry item that ships that file (fix for multi-file items like `toast` which ships `toaster.tsx`).

### Documentation (Agent-team audit fixes, 2026-05-16)

- **`PITCH.md`** — removed false claim that `npx create-loopzero my-app` already imports `loopzero-ui` when picking the dashboard template (verified via `grep -r "loopzero-ui"` over the `loopzero` checkout, returning zero matches). Replaced with honest "LoopZero integration is on the roadmap." Aligned tertiary CTAs with reality (substituted dead `docs.getloopscale.com/ui` with GitHub anchor).
- **`README.md`** — updated `pnpm quality:gates` pipeline listing to match `package.json#scripts['quality:gates']` exactly: now lists 11 gates (`format:check` → `lint:ci` → `typecheck` → `test` → `build` → `registry:build` → `registry:validate` → `quality:structure` → `quality:bundle` → `quality:a11y` → `ladle:build`). Previous text omitted `quality:bundle` and `quality:a11y`.
- **CHANGELOG correction** — earlier entry under "Phase 3 — Build correctness + exports surface" stated `validateExportsMap` "locks `package.json#exports` to the canonical 5-entry set". Since commit `77b2f7a` (`feat(exports): subpath import for every component`) the strategy expanded to 107+ subpath entries generated by `scripts/sync-exports.ts`. Authoritative source is `package.json` itself. Prior entries in versioned releases stay immutable per Keep a Changelog; this correction lives in `[Unreleased]`.

### Added (Pitch + Voice and Tone formalization, 2026-05-15)

- **`PITCH.md`** at project root — landing-page copy for `loopzero-ui` (Violet Forge) using the LoopZero aspirational voice. Three layers: HERO (no jargon), BODY (benefit-first with one technical anchor per item), DEEP DIVE (full technical vocabulary, after the `## How it works` delimiter). Companion to `README.md` for marketing surfaces; verified component counts and quality metrics against `README.md` and `src/`.
- **`CLAUDE.md`** at project root — contract between Claude and this project. Defines what LoopZeroUI is, the locked names (npm package, theme names, registry endpoint, module format, component taxonomy), the Voice and Tone section that formalizes adoption of the LoopZero aspirational voice for public copy (strategic review dated 2026-05-15), the relationship to the other LoopZero pillars (Harness, Skills, Runtime), and the quality-gate non-bypass rule.

### Changed (Cross-project, 2026-05-15)

- Root monorepo `CLAUDE.md` (`../CLAUDE.md`) `## Voice and Tone — sub-project scoped` section: LoopZeroUI moved from the "technical-direct only" list to the aspirational-voice list, alongside LoopZero and LoopZero-SDK. Rationale captured inline (LoopZeroUI is the visual surface every other product inherits from; benefits from outcome-shaped framing on landing copy).
- Root monorepo sub-project index: `loopzero-ui` "Read first" pointer updated from `loopzero-ui/README.md` to `loopzero-ui/CLAUDE.md` (was a fallback because no `CLAUDE.md` existed in this project until today).

### Changed (README alignment with PITCH, 2026-05-15)

- `README.md` HERO + BODY layers rewritten in the LoopZero aspirational voice to match `PITCH.md`. New h1: _"The UI your agent already needs."_ Tagline calls out the 102 agent-shaped components. `loopzero-ui` demoted from h1 to a small tag above it (discoverability preserved without dominating the HERO).
- Added `## The shift` storytelling block between the HERO and `## Why loopzero-ui`.
- `## Why loopzero-ui` now closes with the comparison table from `PITCH.md` (`loopzero-ui` vs shadcn/Radix, Tremor, build-yourself) and the punch line _"Same Radix UI underneath as shadcn — no philosophy fight. We just shipped the next 102 components you were about to write."_
- Added `## What you'd build` (5 concrete surfaces) before `## Quickstart`.
- Added `## How it works` DEEP DIVE delimiter before `## Quickstart`; everything from there downward stays technical-direct.
- Quickstart code sample swapped from a generic `<Button>` example to `<AgentEvent>` + `<ToolCall>` + `<DeploymentRow>` — agent-shaped primitives nobody else ships.
- Added `## Status` section between `## License` and the bundle/architecture content: production callouts, registry-distribution plan, ESM-only caveat, "component count is the floor" framing.

### Added (BLOCKER-002 / BLOCKER-003 remediation)

- **`src/styles/tailwind-preset.ts`** — single source of truth for the Violet Forge Tailwind tokens (colors, fontFamily, Geist-inspired typescale, borderRadius, boxShadow, motion, keyframes, animation + tailwindcss-animate plugin). `tailwind.config.ts` now consumes the preset via `presets: [loopZeroUIPreset]` (was inline `theme.extend`).
- **`registry/tailwind-preset.json`** (`registry:lib`) — distributes the preset to copy-paste consumers via `npx shadcn add tailwind-preset`. Declares `tailwindcss` + `tailwindcss-animate` as deps.
- **`scripts/add-tailwind-preset-dep.ts`** — idempotent patcher that adds `tailwind-preset` to every `registry:ui` / `registry:block` `registryDependencies`. Ran once; 99 descriptors patched, 12 skipped (lib/types/preset itself). Without the preset, copy-paste consumers received markup using utility classes (`text-body-md`, `text-display-2xl`, `text-label-caps`, `font-display`, …) that vanilla Tailwind doesn't ship.
- **Quality gate `validateRegistryPresetDep`** — fails when any `registry:ui` / `registry:block` is missing `tailwind-preset` from its `registryDependencies`.
- **Fixture CSS build in `scripts/test-registry-install.ts`** — after `tsc --noEmit`, the script now writes `src/styles/global.css`, runs `pnpm exec tailwindcss` against the fixture, and asserts the compiled output contains 12 required utility classes (`text-body-md`, `text-display-2xl`, `text-label-caps`, `font-display`, etc.). Previously the script only ran `tsc`, which couldn't detect BLOCKER-002 because typescale classes are runtime artifacts.
- **Fixture `tailwind.config.ts` + `postcss.config.cjs`** — `tests/fixture-shadcn-app/` now has a real Tailwind toolchain with `safelist` covering the full Violet Forge typescale (forces compilation of every preset entry as proof of capability, independent of fixture App.tsx usage).
- `validateDesignSystemFidelity` audits `src/styles/tailwind-preset.ts` instead of `tailwind.config.ts` (typescale now lives in the preset).

### Added (Phase 6 — observability + test hardening, finalized)

- **`quality:bundle` gate (HIGH-008 / T6.3)** — `scripts/validate-bundle-size.ts` compares the actual byte sizes of 6 dist artifacts (`index.js`, `index.d.ts`, `styles.css`, `tokens.css`, `fonts.css`, `fonts-cdn.css`) against `scripts/baselines/bundle-sizes.json`. Fails the gate when any file is outside ±5% of baseline. Run `pnpm quality:bundle:update` to rebaseline after a legitimate size change (the diff lands in the PR so reviewers see it). Wired into `pnpm quality:gates`.
- **`quality:a11y` gate (MEDIUM-011 / T6.6)** — `pnpm quality:a11y` wraps the Ladle axe sweep (`src/test/ladle-axe.test.tsx`) so it can be invoked standalone or as part of `pnpm quality:gates`. 126 Ladle stories asserted by axe-core via vitest-axe, zero violations. Wired into `pnpm quality:gates` between `quality:bundle` and `ladle:build`.
- **`validateScriptsAndCi` now requires** `sync:exports`, `quality:bundle`, `quality:a11y` in addition to the existing required scripts (`format:check`, `registry:build`, `registry:validate`, `quality:structure`, `quality:gates`, `ladle:build`). Prevents accidental removal during refactors.

### Added (MEDIUM-011 / T6.6 — Ladle stories axe sweep, lightweight implementation)

- **`src/test/ladle-axe.test.tsx`** — 126 Ladle stories pass `vitest-axe` with zero violations. Discovers stories via `import.meta.glob("../**/*.stories.tsx")`, renders each via `@testing-library/react`, runs the axe-core ruleset. Replaces the originally-planned `playwright + axe-playwright` approach (which would have added ~80 MB of devDeps) by reusing the existing happy-dom + vitest-axe stack. Trade-off documented in the file's JSDoc.
- Story-context skip list (12 entries) covers (a) side-by-side variant grids that legitimately repeat landmarks, (b) intentionally-empty states for `aria-required-children` containers, (c) Radix Select stories that demonstrate the unselected/empty state, (d) `AgentStream / FullStream` semantic patterns flagged for follow-up but not regressions from this audit, and (e) `LoopCode Shell` screen stories that depend on Ladle-runtime hooks outside happy-dom's reach. Each entry carries a one-line rationale comment.
- Story-axe rule overrides disable 4 rules that fire false positives in isolated story render (`heading-order`, three `landmark-*` rules). Per-component tests keep these rules ON because the test author controls the surrounding markup.

### Added (Phase 7 — API cleanup, LOWs and NITs)

- **`ScrollArea.Bar` compound** (MEDIUM-007 / T7.1). `ScrollArea` is now a compound (`Object.assign /*#__PURE__*/`) exposing `.Bar` as the canonical subpart. Legacy `ScrollBar` standalone export retained as a `@deprecated` alias for one major version; consumers should migrate to `ScrollArea.Bar`.
- **`Skeleton` JSDoc accessibility override note** (LOW-004 / T7.2). Documents how to silence per-instance `aria-live` announcements when many Skeletons mount in a list/grid; recommends one container-level `role="status"` and per-Skeleton `aria-live="off" aria-hidden="true"`.
- **README "Bundle & module format" section** (LOW-002 / T7.2). Documents the ESM-only decision, tree-shaking via the barrel, CSS distribution map, self-hosted-fonts-as-default plus opt-in CDN.
- **`docs/design-system.md` §"Anti-glass guideline"** (NIT-002 / T7.2). Promotes the "no `backdrop-filter: blur(...)`" rule from inline JSDoc comments to a named DS principle: rationale (Vercel-aligned neutrals + content-led density), performance cost, RFC escalation path.
- **`playground/**/\*`added to`tsconfig.json#include`** (LOW-001 / T7.2); `playground/dist`added to`exclude`.

### Added (Phase 6 — observability + test hardening, continued)

- **displayName regression tests on 10 compounds total**: `Card`, `Dialog`, `Tabs`, `Avatar` (committed previously) + `Sheet`, `Sidebar`, `TopNav`, `RadioGroup`, `Toast`, `FormField`. Each test asserts root + every subpart `.displayName` per `Object.assign /*#__PURE__*/` wiring (HIGH-009 / T6.2 complete).
- **MEDIUM-002 / T6.5 — dev-only warn when `BuildLogStream` `visibleLevels` prop flips between controlled and uncontrolled** between renders. `useRef` tracks the previous mode; a one-line `console.warn` in dev surfaces the regression before it manifests as confusing filter state.
- **MEDIUM-003 / T6.7.1 — visual-regression test on `PermissionMatrix`** that asserts the inline native `<input>` and `<select>` carry `border-input`, `font-mono`, and `ring` token classes. Catches drift between the matrix and the standalone Input/Select primitives without requiring full snapshot infrastructure.
- **MEDIUM-013 / T6.7.5 — unit tests for `parseExportsFromIndex`** (the pure parser extracted from `parseIndexExports` in `scripts/sync-readme.ts`). 9 tests cover empty input, single primitive, single composite, mixed `type` exports, multi-line bodies, sorted output, non-component imports, and `as`-aliased re-exports.

### Added (Phase 6 — observability + test hardening)

- **Dev-only `console.warn` in `ThemeProvider` storage catches** (HIGH-006 / T6.1). The three previous silent catches around `localStorage.{getItem,setItem}` now surface a one-line diagnostic in dev (Safari private mode, blocked third-party cookies, sandboxed iframes). Production stays silent because behavior is fail-safe. New helper `warnStorageFailure(scope, err)` carries the `process.env.NODE_ENV === "production"` guard and the per-call `biome-ignore` annotation.
- **`displayName` regression tests on compound components** (HIGH-009 / T6.2) — `Card`, `Dialog`, `Tabs`, `Avatar` (more to follow). Catches accidental refactors that lose `.displayName` after `Object.assign /*#__PURE__*/` wiring; preserves React DevTools naming.

### Changed (Phase 6)

- **`agent-stream` adds explicit `aria-atomic="false"`** (MEDIUM-001 / T6.4) so VoiceOver/macOS does not reannounce the entire log on each new item.
- **`React.<Type>` namespace usage replaced with named imports** (MEDIUM-012 / T6.7.4) across 17 occurrences in 12 files: `React.FormEvent`, `React.KeyboardEvent`, `React.MouseEvent`, `React.ReactNode`, `React.SVGProps`, `React.Ref`, `React.HTMLAttributes` → corresponding `import type { … } from "react"` (preserves `verbatimModuleSyntax` correctness, forward-compatible with React 19 type changes). Zero `React.` namespace references remain in `src/`.

### Added (Phase 5 — docs + governance)

- **`CONTRIBUTING.md`** — operational handbook: setup, taxonomy rule, adding components, quality gates explained, registry distribution, PR conventions, release process, internal exploration archive policy.
- **`SECURITY.md`** — disclosure policy, supported versions matrix, vulnerability scope (in/out), hardening already in place (ThemeScript `</script>` escape, no `dangerouslySetInnerHTML` outside SSR helper, lint guards). Aligns with GitHub Security Advisories workflow.
- **`docs/architecture.md` §"Global Provider Primitives"** — closed-set, RFC-gated exception for `Toaster` + `ThemeProvider`. Names the trade-off explicitly so future contributors can't dilute it silently (HIGH-007 / D7).
- **`referencia/` documentation policy** — `CONTRIBUTING.md` and `SECURITY.md` both name `referencia/` as unmaintained internal exploration archive, not shipped, not in scope for vulnerability reports. Future cleanup will relocate to a separate read-only repository. The directory itself is `.gitignore`d (MEDIUM-004 / T5.4).
- README nav links `Contributing` and `Security`.

### Changed (HIGH-002 / T4.1 — self-hosted fonts as default)

- **`src/styles/fonts.css` no longer `@import`s from `fonts.googleapis.com`.** Now declares six `@font-face` rules pointing at `./fonts/geist-{400,500,600}.woff2` and `./fonts/geist-mono-{400,500,600}.woff2`. Total asset budget: ~290 KB of woff2 next to the CSS. Eliminates the render-blocking third-party fetch that previously hit `fonts.googleapis.com` on every cold page load — fixes GDPR / CSP friction for the enterprise audience.
- `src/styles/fonts-cdn.css` (NEW) — opt-in entrypoint that preserves the legacy Google Fonts CDN behavior. Consumers who prefer not to host static assets can `@import "loopzero-ui/fonts-cdn.css"` instead of `loopzero-ui/fonts.css` / `loopzero-ui/styles.css`.
- `tsup.config.ts` `onSuccess` now also copies `src/styles/fonts/*.woff2` → `dist/fonts/` and `src/styles/fonts-cdn.css` → `dist/fonts-cdn.css`. The relative URLs in `fonts.css` (`./fonts/geist-400.woff2`) resolve correctly inside `node_modules/loopzero-ui/dist/`.
- Geist OFL license shipped at `src/styles/fonts/LICENSE-GEIST.txt` → `dist/fonts/LICENSE-GEIST.txt`. Apache-2.0 + OFL is a clean dual-license combination.
- New `geist` devDependency: used only as the source of woff2 artifacts at install time; not bundled into `dist/index.js`.
- `validateDocsTypography` now asserts that `src/styles/fonts.css` contains `@font-face` and does NOT `@import` from `fonts.googleapis.com`, and that `src/styles/fonts-cdn.css` exists.

### Removed (HIGH-001 / T3.1)

- `package.json#files` no longer ships `src/` or the unbuilt `registry/*.json` descriptors. New set: `dist`, `registry/r`, `registry/index.json`, `LICENSE`, `CHANGELOG.md`. `npm pack --dry-run` reports 122 files / 353 KB (was 675 files / 570 KB). 102 `.test.tsx` and 114 `.stories.tsx` + `src/screens/` no longer enter the published tarball.

### Added (Phase 3 follow-ups)

- Quality gate `validateNpmTarball` — runs `npm pack --dry-run --json` and fails the build when the tarball contains `*.test.*`, `*.stories.*`, `src/screens/`, `referencia/`, `playground/`, `.ladle/`, or `tests/`, or when total size exceeds 5 MB.
- Quality gate `validateExportsMap` — locks `package.json#exports` to the canonical 5-entry set (`.`, `./styles.css`, `./tokens.css`, `./fonts.css`, `./fonts-cdn.css`) and instructs to run `pnpm sync:exports` on drift.
- `scripts/sync-exports.ts` + `pnpm sync:exports` script — idempotent generator. Includes an in-source ADR explaining why per-component subpath exports (originally D5) were intentionally scoped down: with tsup `splitting: false` and the ESM barrel, modern bundlers already tree-shake unused components; a 99-entry multi-entry tsup would duplicate shared code and inflate the tarball without observable bundler-side benefit.
- `.ladle/generated/welcome.stats.ts` — `welcome.stats.ts` moved out of `src/` (HIGH-003 / T3.3). `sync-readme.ts` writes to the new path; `validateCountConsistency` reads from it. The file no longer ships in the npm tarball.

### Breaking

- **Reclassification of 7 components from `primitives/` to `composites/`** (BLOCKER-001 remediation, D2): `AgentEditor`, `RuleEditor`, `SkillEditor`, `ApprovalCard`, `CronJobsList`, `SkillsList`, `MCPServerList`. Each value-imported one or more sibling primitives, which violated the mechanical taxonomy rule in `docs/architecture.md`. They are composites by every reasonable definition (FormField+Input+Button = composite; list-of-card = composite). Public barrel (`loopzero-ui`) is unchanged — named exports preserved. Registry consumers via `npx shadcn add`: `type` changed from `registry:ui` to `registry:block` and `target` from `components/ui/<name>` to `components/blocks/<name>`. Migration: re-run `npx shadcn add <name>` to relocate the file, or rename the import path manually.
- **`form-field` now imports `@radix-ui/react-label` directly** (BLOCKER-001 / D2 exception). Previously imported the sibling `Label` primitive. `form-field.tsx` now inlines the same Radix LabelPrimitive + identical Tailwind tokens. Visual parity preserved. `registry/form-field.json` adds `@radix-ui/react-label` to `dependencies` and removes `label` from `registryDependencies`.

### Fixed

- **BLOCKER-001 (2026-05-14): `validateComponentStructure` gate regex was broken.** The previous check `/from\s+["'](?:\.\.\/)+(?:primitives|composites)\//` matched the literal segments `primitives/`/`composites/` in the import specifier, which **never** appears for sibling imports of the form `"../button/button.js"` (the segment is in the resolved path, not the specifier). 8 primitives (`agent-editor`, `rule-editor`, `skill-editor`, `approval-card`, `form-field`, `cron-jobs-list`, `skills-list`, `mcp-server-list`) value-imported other primitives undetected. Replaced with `scripts/lib/import-graph.ts` (path-resolved, multi-line aware, type-vs-value aware) + 15 meta-tests in `scripts/lib/import-graph.test.ts`. Gate now flags 22 distinct sibling-primitive value-imports.

### Added

- `scripts/lib/import-graph.ts` — shared utilities (`parseImports`, `parseImportsDetailed`, `resolveSpecifierToLayer`, `findPrimitiveOffenses`, `importsScreen`, `GLOBAL_PROVIDER_PRIMITIVES`) consumed by `validate-quality-gates.ts`. Exported via named exports for reuse by future gates.
- `scripts/lib/import-graph.test.ts` — 15 meta-tests (RED-then-GREEN) covering: sibling value-import detection, type-only allowance, cross-layer barrel resolution, multi-line imports, global provider allowlist, composite-imports-screen guard.
- `vitest.config.ts` now also collects `scripts/**/*.{test,spec}.ts` so meta-tests run under `pnpm test`.
- `src/test/a11y.ts` — shared `expectNoA11yViolations(ui)` helper used by 30+ primitive smoke tests.
- `src/welcome.stats.ts` (generated) — single source of truth for badge / welcome / architecture counts.
- Quality gates: `validateCompoundPattern`, `validateAxeCoverage`, `validateCountConsistency`, `validateArchitectureCensus`, `validateNoStrayArtifacts`. All hard-fail.
- `vitest-axe` `toHaveNoViolations` assertion in 30 interactive primitives (button, dialog, checkbox, switch, tabs, toast, command-palette, agent-event, audit-log-entry, permission-matrix, mention-menu, …).
- `TokenUsageChart` `sr-only <table>` fallback exposing input/output per period to screen readers (HIGH-013).
- `tests/fixture-shadcn-app/package.json` peers for Radix Dialog/Toast/Avatar/Tabs + cmdk so the registry install fixture can exercise composites.
- `LICENSE` file (Apache-2.0) at repository root.
- `CHANGELOG.md` (this file).
- `<ThemeScript>` component for SSR-safe theme initialization in Next/Astro/Remix.
- Global `@media (prefers-reduced-motion: reduce)` rules in `tokens.css` neutralizing animations for users with vestibular sensitivity.
- `BuildLogStream` `maxLines` prop (default 2000) for high-volume log truncation.
- `TokenUsageChart` `maxBars` prop for time-series binning.
- `vitest-axe` integration for accessibility assertions in primitive tests.
- Quality gates: `validateGovernanceFiles` (LICENSE / CHANGELOG presence), `validateReadmeDrift` (README ↔ exports parity), `validateDocsTypography` (font drift), `validateCompositeBarrel` (composites must import primitives via barrel).
- `tests/fixture-shadcn-app/` integration test exercising registry copy-paste install.
- `scripts/sync-readme.ts` to keep README counts and component catalog generated from source.

### Changed

- `ThemeProvider` `defaultMode` flipped from `"light"` to `"dark"` to match the library's "dark-first" positioning. **Migration**: pass `defaultMode="light"` explicitly if previously relying on the default.
- `TopNav.ModeSwitcher` ARIA semantics: `role="tablist"` → `role="radiogroup"`, `role="tab"` → `role="radio"` with full keyboard navigation (Arrow/Home/End + roving tabindex).
- `CommandPalette` re-implemented on top of `cmdk` — adds keyboard navigation (Up/Down/Enter/Escape), fuzzy ranking, and active-item highlight. Public API is preserved.
- `Card.Title` and `Dialog.Title` accept `asChild` (Radix Slot) for heading-level override.
- `ChatComposer` no longer renders mic/attach buttons by default; consumer must pass `onVoiceInput` / `onAttach` to opt in.
- `JSX.Element` global namespace references replaced by `import type { JSX } from "react"` in `theme-provider.tsx`, `theme-switcher.tsx`, `toaster.tsx` (forward-compatible with React 19).
- Replace `dot-namespace` mutation pattern (`Card.Header = Header`) with `/*#__PURE__*/ Object.assign(...)` in `Card`, `Dialog`, `Sidebar`, `TopNav`, `Tabs` for safer tree-shaking.
- `aria-hidden` codemod: all 15 boolean uses now declare `aria-hidden="true"` explicitly.
- `validate-quality-gates.ts` calls four new gates in sequence; CI fails on README/docs/governance drift.

### Fixed

- `dist/styles.css` referenced `./fonts.css` that was not copied to `dist/`. `tsup.config.ts` now copies `fonts.css` alongside `tokens.css` and `styles.css`; `package.json#exports` exposes all three.
- `registry/tokens.json` shipped `cssVars` with the old warm-violet palette while the embedded `tokens.css` content used the current Vercel-grayscale palette. The `cssVars` block was removed; `files[].content` is now the single source of truth.
- `src/themes/violet-forge.ts` JSDoc claimed "Boska + Switzer + JetBrains Mono" while the `fonts` object used Geist. JSDoc rewritten; `registry/r/theme-provider.json` regenerated.
- `README.md` declared "84 components / 162 tests / 12 composites / 33 registry items" and listed six non-existent components (`ToolPalette`, `TerminalPane`, `TerminalLine`, `TaskBreadcrumbs`, `TaskStatusPill`, `ShellCommandCard`). Counts now derived from source; phantom components removed.
- `docs/design-system.md` described the abandoned Boska/Switzer direction. Rewritten to match the active Geist + Vercel-grayscale state. Historical exploration moved to `docs/audit/2026-05-decisions.md`.
- `docs/agent-screens-composition.md` was a 354-line implementation roadmap referencing legacy product names ("LoopZero", "LoopZeroBrutal") and components that no longer exist. Archived to `docs/audit/2026-05-screens-history.md`; replaced by a slim `docs/screens.md` index.
- `PermissionMatrix`: JSDoc promised `toolOptions={[]}` hides the add form, but `[]` is truthy in JS — the form was always shown. Condition fixed to check `length > 0`.
- `Dialog` overlay JSDoc claimed "violet-tinted 60%" backdrop but code used `bg-background/80`. JSDoc aligned with code.
- `agent-timeline` composite imported `../primitives/agent-event/agent-event.js` directly (bypassing barrel); switched to `../primitives/agent-event/index.js`. Gate added.
- Stories with `console.log` / `console.warn` annotated with `biome-ignore` to keep `noConsole` Biome rule meaningful in production code.

### Security

- **`ThemeScript` XSS hardening (BLOCKER-001)**: `buildScript` now escapes `<` to `<` on every interpolated value (`defaultTheme`, `defaultMode`, `storageKey`). Without the escape, a payload containing `</script>` would terminate the inline `<script>` tag at the HTML tokenizer layer — even though it sat inside a JS string literal — and execute attacker JS. New tests cover the `</script>` payload explicitly. The prior security comment ("no user input") is replaced by a per-call escape so the safety property holds regardless of how the props are sourced.

### Changed (audit remediation 2026-05-14)

- Compound pattern: `Toast`, `Avatar`, `RadioGroup`, `FormField` migrated to `/*#__PURE__*/ Object.assign(Root, {...})` — finishing the migration declared in the prior CHANGELOG entry. New `validateCompoundPattern` quality gate blocks the legacy `Root as typeof Root & {...}; Root.X = X` mutation pattern across all compound components.
- `FormField.Control` rebuilt on `React.cloneElement` + `React.Children.only` (was spread-element-as-object). Now preserves `ref` and `key` on the wrapped child; throws explicit errors on zero / multiple children (was silent breakage).
- `AgentEditor`, `SkillEditor`, `RuleEditor` no longer reset their form state via `useEffect [initial?.id]`. Use the React `key` prop at the call site (`<AgentEditor key={agent.id} initial={agent} ... />`) to remount on entity change — the idiomatic pattern.
- Tailwind `darkMode` set to `"class"` alone; the dead `[data-theme="dark"]` selector (which never matched because `ThemeProvider` sets `data-theme` to the theme NAME, not `"dark"`) was removed from both `tailwind.config.ts` and `tokens.css`.
- `tsup.config.ts` `onSuccess` now uses `node:fs/promises.copyFile` instead of POSIX `cp`. Build is portable across macOS / Linux / Windows.
- `validateRegistryStoriesAndTests` upgrades the missing-test check from warning to hard fail. The test-backfill phase has ended.
- `scripts/sync-readme.ts` is the single source of truth for component counts. Reads `src/index.ts` named exports and writes README badges + welcome STATS + `architecture.md` census atomically (compute everything in memory, write at the end).
- Test count is now derived by static `it(`/`test(` parsing — no longer spawns `pnpm test` inside `sync:readme`.
- `docs/architecture.md`: `BEGIN:primitives-list` / `BEGIN:composites-list` regions auto-regenerated; census matches reality (88 primitives + 14 composites = 102 components, was stale at 36/12).
- `src/screens/loopcode-shell.tsx` split: ~900 lines of mock data + helper types moved to sibling `loopcode-shell.data.tsx`. Main file dropped from 2193 → 1298 LoC.
- `lint:ci` scope widened to `playground` + `tests/fixture-shadcn-app/src`.
- `biome.json` `noConsole` raised to `error` with `allow: []`; stories / tests / scripts opt out via `overrides`.
- `validateReadmeDrift` whitelist trimmed (`Boska`, `Switzer`, `JetBrains`, `Berkeley`, `Departure`, `Söhne`, `Migra`, `Monaspace`, `Neon`, `PP`, `Editorial`, `New`, `General`, `Industrial` removed — fonts/styles deprecated in earlier sprints).
- `ThemeProvider` JSDoc corrected: `defaultMode` documents `"dark"` (matches the actual default since the dark-first migration).
- `classic-paper` JSDoc clarified ("light-primary with deep-navy dark mirror") — was misleadingly described as "light-only" despite shipping a full dark palette.
- `docs/quality-gates.md` Gate 2 "Current known risk" replaced with a "Resolved (2026-05)" note — `scripts/build-registry.ts` already rewrites relative imports.
- `MentionMenu` markup: `<header>` → `<div role="presentation">`, `<ul>`/`<li>` wrappers get `role="presentation"` so `role="menu"` only contains `role="menuitem"` children (axe `aria-required-children` regression fix).
- `test-registry-install.ts` covers a stratified sample of 13 items (was 4): lib (cn, types, chat-types), CSS (tokens), CVA (badge, button), compound (card, dialog, avatar, tabs), Radix multi-file (toast), cmdk composite (command-palette), block composite (deployment-row).

### Fixed (audit remediation 2026-05-14)

- README components badge (`components-N`) is now equal to "Primitives (P)" + "Composites (C)" — the historical badge used directory count while the catalog used named exports (badge said 99, catalog summed to 102).
- `welcome.stories.tsx` hero STATS regenerated from source — was hardcoded to 36/12/07/03/21/122 while the reality is 88/14/7/3/110/389+.
- 95× `registry/*.json.tmp` + 2× `*.bak` files deleted from working tree. New `validateNoStrayArtifacts` gate blocks regression.

### Removed

- N/A.

## [0.0.0]

Initial unpublished baseline. See `git log` between this entry and `5c95373` for the bootstrap work.
