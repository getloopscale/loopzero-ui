---
"loopzero-ui": minor
---

Add the components of a team of bots. `BotFace` draws a face with 7 shapes, 10 colors and 8 moods; `botFaceFor(handle)` gives a stable one and `botFaceSvg(look)` returns the same drawing as SVG text. Around it: `BotFacePicker`, `BotRoster`, `BotRosterItem`, `BotStatus`, `BotMessage`, `BotProfileForm`, `NewBotDialog`, `TeamRulesDialog`, `AutopilotSwitch`, `DeleteBotButton`, `BotRoutineList`, `BotRoutineForm` and `BotComputerPanel`. Every component takes data and callbacks, and its texts through `labels`. The motion is part of `styles.css` and is exported as `loopzero-ui/bot-face/animations.css`.

`AgentProfile` and `AgentHandoff` accept a `face` in place of initials, and `ApprovalCard` accepts `requestedBy`. `AgentComposer` accepts `menuTitles`, so an `@` that lists bots does not open a menu titled Files.
