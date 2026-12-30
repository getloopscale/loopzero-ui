import { useTheme } from "@kit/themes/theme-provider.js";
import { useEffect, useRef, useState } from "react";
import { type PreviewTheme, readReadyMessage, readSizeMessage } from "./preview-messages";

export const previewUrl = (story: string, theme: string, mode: string, demo?: string) =>
  `/preview.html?${new URLSearchParams({ story, theme, mode, ...(demo ? { demo } : {}) })}`;

interface PreviewFrameProps {
  title: string;
  story: string;
  demo?: string;
  /** Lays the page out at this width and shrinks it to fit. Narrow windows get the real width. */
  designWidth?: number;
  height?: number;
}

export function PreviewFrame({ title, story, demo, designWidth, height }: PreviewFrameProps) {
  const { theme, mode } = useTheme();
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(320);
  // Later theme changes go by message: a new address would reload the frame and lose its state.
  const [first] = useState({ theme: theme.name, mode });

  useEffect(() => {
    const sendTheme = () => {
      const message: PreviewTheme = { kind: "preview-theme", theme: theme.name, mode };
      frame.current?.contentWindow?.postMessage(message, window.location.origin);
    };
    sendTheme();
    // The frame can start listening after this message, so it also asks for the theme by itself.
    const onMessage = (event: MessageEvent) => {
      if (readReadyMessage(event) && event.source === frame.current?.contentWindow) sendTheme();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [theme.name, mode]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const size = readSizeMessage(event);
      if (size && event.source === frame.current?.contentWindow) setContentHeight(size.height);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const scale = designWidth && width >= 700 ? Math.min(1, width / designWidth) : 1;
  const visible = height ?? Math.min(640, Math.max(200, contentHeight));

  return (
    <div ref={box} className="overflow-hidden" style={{ height: visible }}>
      <iframe
        ref={frame}
        title={title}
        src={previewUrl(story, first.theme, first.mode, demo)}
        loading="lazy"
        className="block origin-top-left border-0"
        style={{ width: `${100 / scale}%`, height: visible / scale, transform: `scale(${scale})` }}
      />
    </div>
  );
}
