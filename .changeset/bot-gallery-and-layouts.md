---
"loopzero-ui": minor
---

Three components join the team of bots. `BotGallery` shows ready-made bots with search, categories and an Add button. `BotWorkReceipt` lists what a bot did and can undo it. `BotMemoryList` shows what a bot remembers, and a person can correct a memory or make the bot forget it.

The components that were there take new optional props:

- `BotRoster`: `layout="grid"` for a page of its own and `layout="compact"` for a narrow rail of faces
- `BotStatus`: `variant="badge"` and `variant="card"`
- `BotMessage`: `variant="bubble"`
- `BotComputerPanel`: `size="thumbnail"` with `onOpen`
- `BotRoutineForm`: `onAddTriggered` and `events`, for a routine started by a call to a link or by an event
- `BotRoutineList`: `startsOn` and `webhookUrl` on each routine

Security: `safeHref` blocks `javascript:` links with a tab, a line break or a control character inside. A browser drops those characters and runs the script.
