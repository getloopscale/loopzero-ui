---
"loopzero-ui": minor
---

`BotFace` has eight more shapes (heart, flower, star, cloud, egg, capsule, pebble and cat), and `BotFaceLook` takes new optional fields: `hair` and `hairColor` with eight big hair styles that fit every shape, `eyes` with six styles, `item` with eight things a bot can hold to tell its job, and `finish` with a shaded, outline or sticker head. `BotFacePicker` sets them all, and its option names can be translated one by one. An item is not drawn on a face smaller than 36 pixels, and hair is cut short below 44.

`botFaceFor` still deals from the first seven shapes, so a bot with no picked face looks the same after the update.

`BotRoster` keeps the face of an idle or turned off bot still, so motion in the list points at the bots that are working or waiting for an answer.
