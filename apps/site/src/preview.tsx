import "@kit/styles/global.css";
import "@kit/styles/theme-fonts.css";
import { ThemeProvider, useTheme } from "@kit/themes/theme-provider.js";
import { type ComponentType, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ALL_THEMES } from "./all-themes";
import { type PreviewReady, type PreviewSize, readThemeMessage } from "./preview-messages";
import { demoNames, loadDemos } from "./stories";

/** One component or screen by itself, in a frame, so its layout answers to the frame's width. */
const query = new URLSearchParams(window.location.search);
const story = query.get("story") ?? "";
const wanted = query.get("demo");
const PADDING = 48;
const ROOM_FOR_FLOATING = 480;
const FLOATING = "[aria-haspopup], [role=combobox], body > [role=dialog]";
const isScreen = story.startsWith("screens/");

function FollowPageTheme() {
  const { setTheme, setMode } = useTheme();
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const message = readThemeMessage(event);
      if (!message) return;
      setTheme(message.theme);
      setMode(message.mode);
    };
    window.addEventListener("message", onMessage);
    const ready: PreviewReady = { kind: "preview-ready" };
    window.parent.postMessage(ready, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, [setTheme, setMode]);
  return null;
}

function Preview() {
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadDemos(story).then(
      (demos) => {
        const name = wanted && demos[wanted] ? wanted : demoNames(demos)[0];
        const demo = name ? demos[name] : undefined;
        if (demo) setDemo(() => demo);
        else setFailed(true);
      },
      () => setFailed(true),
    );
  }, []);

  useEffect(() => {
    if (!box.current || isScreen) return;
    let floats = false;
    const report = () => {
      const content = box.current?.offsetHeight ?? 0;
      // A menu or dialog opens outside the page's flow. Its room is there before the click, because
      // a Select closes when the window changes size.
      floats ||= content <= PADDING || document.querySelector(FLOATING) !== null;
      const height = floats ? Math.max(content, ROOM_FOR_FLOATING) : content;
      const size: PreviewSize = { kind: "preview-size", height };
      window.parent.postMessage(size, window.location.origin);
    };
    const resized = new ResizeObserver(report);
    const opened = new MutationObserver(report);
    if (Demo) {
      resized.observe(box.current);
      opened.observe(document.body, { childList: true });
      report();
    }
    return () => {
      resized.disconnect();
      opened.disconnect();
    };
  }, [Demo]);

  return (
    <div ref={box} className={isScreen ? undefined : "p-6"}>
      {failed ? <p className="text-body-md">This preview did not load. Reload the page.</p> : null}
      {Demo ? <Demo /> : null}
    </div>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("preview.html has no #root element");

createRoot(root).render(
  <ThemeProvider
    themes={ALL_THEMES}
    defaultTheme={query.get("theme") ?? "loopscale"}
    defaultMode={query.get("mode") === "light" ? "light" : "dark"}
    respectSystemMode={false}
    storageKey={null}
  >
    <FollowPageTheme />
    <Preview />
  </ThemeProvider>,
);
