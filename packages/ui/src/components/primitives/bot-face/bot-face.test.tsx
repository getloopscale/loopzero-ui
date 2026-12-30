import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import {
  BOT_DEPARTMENTS,
  BOT_FACE_ACTIVITIES,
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
const movePointer = (clientX = 900, clientY = 0) =>
  act(async () => {
    window.dispatchEvent(new MouseEvent("pointermove", { clientX, clientY }));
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

  it("acts out each activity with its own drawing, in place of what the bot holds", () => {
    const held = { ...LOOK, item: "phone" } as const;
    const scenes = BOT_FACE_ACTIVITIES.map((activity) => {
      const { container } = render(<BotFace look={held} activity={activity} />);
      return pathsOf(container.querySelector('[data-part="scene"]') as Element).join();
    });
    expect(new Set(scenes).size).toBe(BOT_FACE_ACTIVITIES.length);
    const paths = (activity?: "code") =>
      pathsOf(render(<BotFace look={held} activity={activity} />).container);
    const phone = paths().filter(
      (d) => !pathsOf(render(<BotFace look={LOOK} />).container).includes(d),
    );
    expect(phone).not.toHaveLength(0);
    for (const d of phone) expect(paths("code")).not.toContain(d);
  });

  it("shows no activity on a bot that failed or sleeps, nor on a small face", () => {
    const sceneOf = (props: object) =>
      render(<BotFace look={LOOK} activity="code" {...props} />).container.querySelector(
        '[data-part="scene"]',
      );
    expect(sceneOf({})).not.toBeNull();
    expect(sceneOf({ mood: "error" })).toBeNull();
    expect(sceneOf({ mood: "asleep" })).toBeNull();
    expect(sceneOf({ size: 24 })).toBeNull();
  });

  it("asks and celebrates with the face too", () => {
    const moodOf = (activity: "approval" | "done") =>
      render(<BotFace look={LOOK} activity={activity} size={24} />).container.querySelector("svg")
        ?.dataset.mood;
    expect([moodOf("approval"), moodOf("done")]).toEqual(["waiting", "happy"]);
  });

  it("draws a minimal face without mouth, crest or raised hand, on every shape", () => {
    const partsOf = (look: BotFaceLook) =>
      render(<BotFace look={look} mood="waiting" />).container.querySelectorAll(
        '[data-part="hand"], [data-part="look"] > path',
      ).length;
    for (const shape of BOT_FACE_SHAPES) {
      expect(partsOf({ ...LOOK, shape })).toBeGreaterThan(0);
      expect(partsOf({ ...LOOK, shape, style: "minimal" })).toBe(0);
    }
    expect(botFaceSvg({ ...LOOK, style: "minimal" })).toBe(
      botFaceSvg({ ...LOOK, style: "minimal", accessory: false }),
    );
  });

  it("tells a waiting minimal face from an idle one without motion, in every eye style", () => {
    for (const eyes of BOT_FACE_EYES) {
      const look = { ...LOOK, eyes, style: "minimal" } as const;
      expect(botFaceSvg(look, { mood: "waiting" })).not.toBe(botFaceSvg(look));
    }
  });

  it("runs a loop around a minimal face only while it works", () => {
    const loops = (props: object) =>
      render(
        <BotFace look={{ ...LOOK, style: "minimal" }} mood="writing" {...props} />,
      ).container.querySelectorAll('[data-part="loop"]').length;
    expect(loops({})).toBe(2);
    expect(loops({ mood: "idle" })).toBe(0);
    expect(loops({ still: true })).toBe(0);
    expect(loops({ activity: "code" })).toBe(0);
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

  const turnOf = (container: HTMLElement) =>
    Number(container.querySelector("svg")?.style.getPropertyValue("--loopzero-bot-face-x"));

  it("turns toward the pointer only when asked", async () => {
    const { container, rerender } = render(<BotFace look={LOOK} />);
    await movePointer();
    expect(turnOf(container)).toBe(0);
    rerender(<BotFace look={LOOK} followPointer />);
    await movePointer();
    expect(turnOf(container)).toBeGreaterThan(0);
  });

  it("with hover, turns while the pointer is over it and rests after it leaves", async () => {
    const { container } = render(<BotFace look={LOOK} still followPointer="hover" />);
    const face = container.querySelector("svg") as SVGSVGElement;
    face.getBoundingClientRect = () => new DOMRect(0, 0, 40, 40);
    await movePointer(38, 20);
    expect(turnOf(container)).toBe(0);
    fireEvent.pointerEnter(face);
    await movePointer(38, 20);
    expect(turnOf(container)).toBeGreaterThan(0);
    await movePointer(900, 20);
    await waitFor(() => expect(face).not.toHaveAttribute("data-follows"));
    expect(turnOf(container)).toBe(0);
  });

  it("does not turn while it sleeps", async () => {
    const { container } = render(<BotFace look={LOOK} mood="asleep" followPointer />);
    await movePointer();
    expect(turnOf(container)).toBe(0);
  });

  it("stops following the pointer when reduced motion is turned on later", async () => {
    const preference = { matches: false };
    vi.stubGlobal("matchMedia", () => preference);
    const { container } = render(<BotFace look={LOOK} followPointer />);
    preference.matches = true;
    await movePointer();
    vi.unstubAllGlobals();
    expect(turnOf(container)).toBe(0);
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
