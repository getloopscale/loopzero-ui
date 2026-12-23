import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { BOT_FACE_COLORS, BOT_FACE_SHAPES, BotFace, botFaceFor, botFaceSvg } from "./index.js";

const LOOK = { shape: "round", color: "blue" } as const;
const pathsOf = (root: ParentNode) =>
  [...root.querySelectorAll("path")].map((path) => path.getAttribute("d"));

describe("BotFace", () => {
  it("is decorative until it has a label", () => {
    const { container, rerender } = render(<BotFace look={LOOK} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<BotFace look={LOOK} mood="thinking" label="Scout is thinking" />);
    expect(screen.getByRole("img", { name: "Scout is thinking" })).toBeInTheDocument();
  });

  it("draws a different face for every mood that is not told by motion alone", () => {
    const faces = (["idle", "thinking", "waiting", "happy", "error", "asleep"] as const).map(
      (mood) => pathsOf(render(<BotFace look={LOOK} mood={mood} />).container).join(),
    );
    expect(new Set(faces).size).toBe(faces.length);
  });

  it("leaves the accessory out when the look says so", () => {
    const full = render(<BotFace look={LOOK} />).container;
    const plain = render(<BotFace look={{ ...LOOK, accessory: false }} />).container;
    expect(pathsOf(plain).length).toBeLessThan(pathsOf(full).length);
  });

  it("turns the eyes toward the pointer only when asked", async () => {
    const move = async () => {
      await act(async () => {
        window.dispatchEvent(new MouseEvent("pointermove", { clientX: 900, clientY: 0 }));
        await new Promise((resolve) => setTimeout(resolve, 40));
      });
    };
    const { container, rerender } = render(<BotFace look={LOOK} />);
    const gaze = () => container.querySelector<SVGGElement>('[data-part="gaze"]')?.style.transform;
    await move();
    expect(gaze()).toBeFalsy();
    rerender(<BotFace look={LOOK} followPointer />);
    await move();
    expect(gaze()).toMatch(/^translate\((?!0\.00px)/);
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotFace look={LOOK} label="Scout" />);
  });
});

describe("botFaceFor", () => {
  it("always gives the same handle the same face", () => {
    expect(botFaceFor("scout")).toEqual(botFaceFor("scout"));
  });

  it("reaches every shape and every color", () => {
    const looks = Array.from({ length: 600 }, (_, i) => botFaceFor(`bot-${i}`));
    expect(new Set(looks.map((look) => look.shape)).size).toBe(BOT_FACE_SHAPES.length);
    expect(new Set(looks.map((look) => look.color)).size).toBe(BOT_FACE_COLORS.length);
  });
});

describe("botFaceSvg", () => {
  it("draws the face the component draws", () => {
    const { container } = render(<BotFace look={LOOK} still />);
    const file = new DOMParser().parseFromString(botFaceSvg(LOOK), "image/svg+xml");
    expect(pathsOf(file)).toEqual(pathsOf(container));
  });

  it("keeps a background from breaking out of its attribute", () => {
    const svg = botFaceSvg(LOOK, { background: '"/><script>alert(1)</script>' });
    const holder = document.createElement("div");
    holder.innerHTML = svg;
    expect(holder.querySelector("script")).toBeNull();
  });
});
