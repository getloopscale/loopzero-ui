---
"loopzero-ui": minor
---

The components share one set of spacing, corner, border, type and icon rules, taken from the LoopScale brand.

- **Borders:** every neutral outline and divider has the same color. The kit used six strengths of it, and the weakest almost vanished in the light theme.
- **Corners:** buttons and fields have 7px corners (`--radius-md`), and panels keep 10px. `ToolCall`, `RuleCard` and `Alert` now have the corners of a panel.
- **Spacing:** a panel has 16px of padding. The medium `Card`, the four prompts and the assistant bubble had 20px, and `RuleCard` had 12px. The forms of `HookConfig` and `PermissionMatrix` start where their title starts, and the small buttons of a card share one height.
- **Type:** `text-title-md` goes from 20px to 16px and `text-label` from 14px to 13px. The title of a medium `Card` uses `text-title-md`. State pills, `Badge` included, are 12px and keep the case of their text, so `<Badge>active</Badge>` reads "active" and no longer "ACTIVE". Buttons, counts and times left the code font.
- **Icons:** one drawing per meaning. An error is a circled X, a warning a triangle, reload a clockwise arrow and a model a brain. `MemoryEditor` shows a notebook, and a cancelled run a "no" sign.

An app that sets its own size or padding through `className` keeps it.
