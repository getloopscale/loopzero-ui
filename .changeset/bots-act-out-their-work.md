---
"loopzero-ui": minor
---

Bots act out what they are doing.

- `BotFace`, `BotStatus` and the bots of `BotRoster` take an `activity`, one of 15 in `BOT_FACE_ACTIVITIES`: `search`, `read`, `document`, `tasks`, `records`, `calendar`, `email`, `message`, `call`, `code`, `connect`, `routine`, `progress`, `approval` and `done`. The face plays it in front of itself from 36 pixels up, and `BotStatus` says it in English, Portuguese and Swedish.
- A look takes `style: "minimal"`: a shape with two eyes, which becomes three dots while it thinks and an exclamation mark when it failed. `BotFacePicker` offers it, and `character` stays the default.
- `followPointer` turns the whole head, where it used to move only the eyes. `followPointer="hover"` follows while the pointer is over the face, and `BotStatus`, `BotRoster` and `BotGallery` use it.
- The face in the `line` variant of `BotStatus` is 40 pixels wide, up from 32, and `mood` is optional there.
