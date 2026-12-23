---
"loopzero-ui": minor
---

Every component was checked on a phone and a desktop screen, in both color modes, with the keyboard and with axe, and what failed is fixed. No export or prop was removed or renamed.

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
