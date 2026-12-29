import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import {
  BOT_DEPARTMENTS,
  BOT_FACE_COLORS,
  BOT_FACE_EYES,
  BOT_FACE_FINISHES,
  BOT_FACE_HAIRS,
  BOT_FACE_HEADWEAR,
  BOT_FACE_ITEMS,
  BOT_FACE_SHAPES,
  BotFace,
  type BotFaceLook,
  botFaceFor,
  botFaceForDepartment,
  botFaceSvg,
} from "./index.js";

const LOOK = { shape: "round", color: "blue" } as const;
const movePointer = () =>
  act(async () => {
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 900, clientY: 0 }));
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
const pathsOf = (root: ParentNode) =>
  [...root.querySelectorAll("path")].map((path) => path.getAttribute("d"));

describe("BotFace", () => {
  it("is decorative until it has a label", () => {
    const { container, rerender } = render(<BotFace look={LOOK} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<BotFace look={LOOK} mood="thinking" label="Scout is thinking" />);
    expect(screen.getByRole("img", { name: "Scout is thinking" })).toBeInTheDocument();
  });

  it("draws what it knows of a saved look and the default for the rest", () => {
    const saved = (look: object) => look as BotFaceLook;
    expect(botFaceSvg(saved({}))).toBe(botFaceSvg(LOOK));
    expect(
      botFaceSvg(
        saved({
          ...{ shape: "toString", color: "coral", eyes: "laser", hair: "bob", hairColor: "coral" },
          ...{ headwear: "crown", item: "sword", finish: "chrome" },
        }),
      ),
    ).toBe(botFaceSvg(LOOK));
    expect(botFaceSvg(saved({ shape: "drop", color: "coral", hair: "wave" }))).toBe(
      botFaceSvg({ shape: "drop", color: "blue", hair: "wave" }),
    );
    expect(render(<BotFace look={saved({ color: "coral" })} />).container.innerHTML).toContain(
      "path",
    );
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

  it("draws every shape, eye style, item and finish differently", () => {
    const drawings = [
      ...BOT_FACE_SHAPES.map((shape) => botFaceSvg({ ...LOOK, shape })),
      ...BOT_FACE_EYES.slice(1).map((eyes) => botFaceSvg({ ...LOOK, eyes })),
      ...BOT_FACE_HAIRS.map((hair) => botFaceSvg({ ...LOOK, hair })),
      ...BOT_FACE_HEADWEAR.map((headwear) => botFaceSvg({ ...LOOK, headwear })),
      ...BOT_FACE_ITEMS.map((item) => botFaceSvg({ ...LOOK, item })),
      ...BOT_FACE_FINISHES.slice(1).map((finish) => botFaceSvg({ ...LOOK, finish })),
    ];
    expect(new Set(drawings).size).toBe(drawings.length);
  });

  it("still tells the moods apart with every eye style", () => {
    for (const eyes of BOT_FACE_EYES) {
      const moods = (["idle", "waiting", "happy", "error", "asleep"] as const).map((mood) =>
        botFaceSvg({ ...LOOK, eyes }, { mood }),
      );
      expect(new Set(moods).size).toBe(moods.length);
    }
  });

  it("gives hair a color of its own, never the color of the head by default", () => {
    for (const color of BOT_FACE_COLORS) {
      const own = botFaceSvg({ shape: "round", color, hair: "puff" });
      expect(own).not.toBe(botFaceSvg({ shape: "round", color, hair: "puff", hairColor: color }));
    }
  });

  it("hides hair under a hat and keeps it with headphones", () => {
    const hair = { ...LOOK, hair: "puff" } as const;
    expect(botFaceSvg({ ...hair, headwear: "hardhat" })).toBe(
      botFaceSvg({ ...LOOK, headwear: "hardhat" }),
    );
    expect(botFaceSvg({ ...hair, headwear: "headphones" })).not.toBe(
      botFaceSvg({ ...LOOK, headwear: "headphones" }),
    );
  });

  it("cuts long hair short on a small face, so the face keeps the room", () => {
    const side = (size: number) =>
      Number(
        render(<BotFace look={{ ...LOOK, hair: "sweep" }} size={size} />)
          .container.querySelector("svg")
          ?.getAttribute("viewBox")
          ?.split(" ")[2],
      );
    expect(side(32)).toBeLessThan(side(96));
  });

  it("leaves out what the bot holds when the face is too small for it", () => {
    const look = { ...LOOK, item: "mail" } as const;
    const plain = pathsOf(render(<BotFace look={LOOK} />).container).length;
    expect(pathsOf(render(<BotFace look={look} size={40} />).container).length).toBeGreaterThan(
      plain,
    );
    expect(pathsOf(render(<BotFace look={look} size={20} />).container)).toHaveLength(plain);
  });

  it("turns the eyes toward the pointer only when asked", async () => {
    const { container, rerender } = render(<BotFace look={LOOK} />);
    const gaze = () => container.querySelector<SVGGElement>('[data-part="gaze"]')?.style.transform;
    await movePointer();
    expect(gaze()).toBeFalsy();
    rerender(<BotFace look={LOOK} followPointer />);
    await movePointer();
    expect(gaze()).toMatch(/^translate\((?!0\.00px)/);
  });

  it("keeps following the pointer after it springs into a new look", async () => {
    const { container, rerender } = render(<BotFace look={LOOK} followPointer morph />);
    rerender(<BotFace look={{ ...LOOK, shape: "heart" }} followPointer morph />);
    await movePointer();
    const gaze = container.querySelector<SVGGElement>('[data-part="gaze"]');
    expect(gaze?.style.transform).toMatch(/^translate\((?!0\.00px)/);
  });

  it("stops following the pointer when reduced motion is turned on later", async () => {
    const preference = { matches: false };
    vi.stubGlobal("matchMedia", () => preference);
    const { container } = render(<BotFace look={LOOK} followPointer />);
    preference.matches = true;
    await movePointer();
    vi.unstubAllGlobals();
    expect(container.querySelector<SVGGElement>('[data-part="gaze"]')?.style.transform).toBeFalsy();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<BotFace look={LOOK} label="Scout" />);
  });
});

describe("botFaceFor", () => {
  it("always gives the same handle the same face", () => {
    expect(botFaceFor("scout")).toEqual(botFaceFor("scout"));
  });

  it("gives the faces it gave in 0.7.0, so an update changes no bot", () => {
    expect(["scout", "quill", "gauge", "inbox", "patch"].map(botFaceFor)).toEqual([
      { shape: "round", color: "pink" },
      { shape: "pixel", color: "teal" },
      { shape: "round", color: "amber" },
      { shape: "round", color: "blue" },
      { shape: "pixel", color: "green" },
    ]);
  });

  it("reaches seven shapes and every color", () => {
    const looks = Array.from({ length: 600 }, (_, i) => botFaceFor(`bot-${i}`));
    expect(new Set(looks.map((look) => look.shape)).size).toBe(7);
    expect(new Set(looks.map((look) => look.color)).size).toBe(BOT_FACE_COLORS.length);
  });
});

describe("botFaceSvg", () => {
  it("draws the face the component draws", () => {
    const look = { ...LOOK, eyes: "bar", hair: "flame", item: "chart", finish: "shaded" } as const;
    const { container } = render(<BotFace look={look} still />);
    const file = new DOMParser().parseFromString(botFaceSvg(look), "image/svg+xml");
    expect(pathsOf(file)).toEqual(pathsOf(container));
  });

  it("keeps a background from breaking out of its attribute", () => {
    const svg = botFaceSvg(LOOK, { background: '"/><script>alert(1)</script>' });
    const holder = document.createElement("div");
    holder.innerHTML = svg;
    expect(holder.querySelector("script")).toBeNull();
  });
});

describe("botFaceForDepartment", () => {
  it("gives each department a uniform of its own", () => {
    const uniforms = BOT_DEPARTMENTS.map((department) => {
      const { headwear, item } = botFaceForDepartment(department, "scout");
      return `${headwear} ${item}`;
    });
    expect(new Set(uniforms).size).toBe(BOT_DEPARTMENTS.length);
  });

  it("always gives the same handle the same face, and different bots different faces", () => {
    const face = (handle: string) => botFaceForDepartment("engineering", handle);
    expect(face("scout")).toEqual(face("scout"));
    const team = Array.from({ length: 12 }, (_, at) => JSON.stringify(face(`bot-${at}`)));
    expect(new Set(team).size).toBeGreaterThan(8);
  });

  it("keeps the shape and color the handle has without a department", () => {
    expect(botFaceForDepartment("legal", "scout")).toMatchObject(botFaceFor("scout"));
  });

  it("dresses a face that was already picked and leaves the rest of it alone", () => {
    const own = { shape: "cat", color: "pink", hair: "wave", eyes: "bar", item: "mail" } as const;
    expect(botFaceForDepartment("design", own)).toEqual({ ...own, headwear: "beret", item: "pen" });
  });
});
