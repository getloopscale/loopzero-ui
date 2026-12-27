import type { Story } from "@ladle/react";
import "../../primitives/slide/themes/default.css";
import { useState } from "react";
import { SlideDeck } from "./slide-deck.js";

export default {
  title: "Composites / Engines / SlideDeck",
};

const HOST =
  "border-border bg-card text-card-foreground h-[540px] w-full max-w-[900px] rounded-lg border p-4";
const WIDE_HOST = HOST.replace("max-w-[900px]", "max-w-[1100px]");

const defaultDeck = `# Welcome to LoopZeroUI

A multi-slide deck rendered from one markdown string.

---

# Navigation

Use ← / → / Space / Home / End or swipe on mobile.

---

# That's it

Press F to enter fullscreen, P or N to open presenter view.`;

export const DefaultDeck: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={defaultDeck} enableHashRouting={false} />
  </div>
);

export const WithGfmTable: Story = () => {
  const md = `# Quarterly KPIs

| Metric | Q1 | Q2 | Q3 |
| --- | --- | --- | --- |
| Revenue | 1.2M | 1.5M | 1.8M |
| Users | 8k | 12k | 18k |

---

# Insights

Revenue grew **50%** quarter-over-quarter.`;
  return (
    <div className={HOST}>
      <SlideDeck slides={md} enableHashRouting={false} />
    </div>
  );
};

export const WithSpeakerNotes: Story = () => {
  const md = `# Pull Request #142

<!-- notes: mention the drop in p99 -->

Adds rate limiting to the public API.

---

# Implementation

<!-- notes: explain token bucket against leaky bucket -->

Token-bucket algorithm with sliding-window guard.`;
  return (
    <div className={HOST}>
      <SlideDeck slides={md} enableHashRouting={false} />
    </div>
  );
};

export const WithFragments: Story = () => {
  const md = `# Progressive Reveal

Press → to advance fragments first, then slide.

* First item appears
* Second item appears
* Third item appears

---

# Done

Regular lists (with \`-\`) reveal all at once.

- Always visible
- Always visible
- Always visible`;
  return (
    <div className={HOST}>
      <SlideDeck slides={md} enableHashRouting={false} />
    </div>
  );
};

export const WithFadeTransition: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={defaultDeck} transition="fade" enableHashRouting={false} />
  </div>
);

export const WithSlideTransition: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={defaultDeck} transition="slide" enableHashRouting={false} />
  </div>
);

export const HashRouting: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={defaultDeck} initialIndex={1} />
  </div>
);

export const HeadlessLayout: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={defaultDeck} enableHashRouting={false}>
      <div
        style={{
          display: "grid",
          gridTemplateRows: "1fr auto",
          gap: 12,
          height: "100%",
        }}
      >
        <SlideDeck.Slides />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <SlideDeck.Controls />
        </div>
      </div>
    </SlideDeck>
  </div>
);

export const WithThumbnails: Story = () => (
  <div className={WIDE_HOST}>
    <SlideDeck slides={defaultDeck} enableHashRouting={false}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, min(35%, 250px)) minmax(0, 1fr)",
          gap: 12,
          height: "100%",
        }}
      >
        <SlideDeck.Thumbnails />
        <div style={{ display: "grid", gridTemplateRows: "1fr auto", gap: 8, minWidth: 0 }}>
          <SlideDeck.Slides />
          <SlideDeck.Controls />
        </div>
      </div>
    </SlideDeck>
  </div>
);

export const PresenterModeOn: Story = () => (
  <div className={HOST}>
    <SlideDeck
      slides={
        "# Slide 1\n\n<!-- notes: speaker note 1 -->\n\n---\n\n# Slide 2\n\n<!-- notes: speaker note 2 -->"
      }
      enableHashRouting={false}
    >
      <div style={{ display: "grid", gridTemplateRows: "1fr auto auto", gap: 8, height: "100%" }}>
        <SlideDeck.Slides />
        <SlideDeck.PresenterView />
        <SlideDeck.Controls />
      </div>
    </SlideDeck>
  </div>
);

export const LargeDeck: Story = () => {
  const md = Array.from(
    { length: 50 },
    (_, i) => `# Slide ${i + 1}\n\nContent for slide ${i + 1}.`,
  ).join("\n\n---\n\n");
  return (
    <div className={WIDE_HOST}>
      <SlideDeck slides={md} enableHashRouting={false}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, min(35%, 250px)) minmax(0, 1fr)",
            gap: 12,
            height: "100%",
          }}
        >
          <SlideDeck.Thumbnails />
          <div style={{ display: "grid", gridTemplateRows: "1fr auto", gap: 8, minWidth: 0 }}>
            <SlideDeck.Slides />
            <SlideDeck.Controls />
          </div>
        </div>
      </SlideDeck>
    </div>
  );
};

export const EmptyDeck: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={[]} enableHashRouting={false} />
  </div>
);

export const SingleSlideDeck: Story = () => (
  <div className={HOST}>
    <SlideDeck slides={"# Only one slide\n\nNo nav needed."} enableHashRouting={false} />
  </div>
);

export const ControlledNavigation: Story = () => {
  const [index, setIndex] = useState(0);
  return (
    <div className={HOST}>
      <p style={{ margin: "0 0 8px", fontSize: 12, opacity: 0.8 }}>
        Current index: {index} (controlled via onIndexChange callback)
      </p>
      <SlideDeck slides={defaultDeck} enableHashRouting={false} onIndexChange={setIndex} />
    </div>
  );
};

export const LongText: Story = () => (
  <div className={HOST}>
    <SlideDeck
      slides={`# A title long enough to need more than one line on a slide of this size

${"This paragraph has more words than a slide should have, so the text gets smaller. ".repeat(14)}`}
      enableHashRouting={false}
    />
  </div>
);
