import { useTheme } from "@kit/themes/theme-provider.js";
import { useCallback, useEffect, useRef, useState } from "react";

/** The size at which the build drew each component. */
const WIDTH = 480;
const HEIGHT = 300;

/**
 * A component as a picture that takes the theme of the page. The frame holds plain HTML without
 * scripts, so a page of them costs little and a change of theme is a change of two attributes.
 */
export function Snapshot({ name }: { name: string }) {
  const { theme, mode } = useTheme();
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);
  const [painted, setPainted] = useState(false);
  const [near, setNear] = useState(false);
  const [html, setHtml] = useState<string>();

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { rootMargin: "800px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    const request = new AbortController();
    fetch(`/snapshots/${name}.txt`, { signal: request.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(response.status)))
      .then(setHtml)
      .catch((cause) => {
        if (!request.signal.aborted) reportError(new Error(`No picture of ${name}`, { cause }));
      });
    return () => request.abort();
  }, [near, name]);

  const paint = useCallback(() => {
    const page = frame.current?.contentDocument;
    // Before it loads, a frame holds an empty document of its own.
    if (page?.readyState !== "complete" || !("snapshot" in page.documentElement.dataset)) return;
    const root = page.documentElement;
    root.dataset.theme = theme.name;
    root.dataset.mode = mode;
    root.classList.toggle("dark", mode === "dark");
    for (const element of page.querySelectorAll<HTMLElement>("[data-scroll-top]")) {
      element.scrollTop = Number(element.dataset.scrollTop);
    }
    setPainted(true);
  }, [theme.name, mode]);
  useEffect(paint, [paint]);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setScale((entry?.contentRect.width ?? WIDTH) / WIDTH),
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={box} className="block h-full w-full overflow-hidden">
      <iframe
        ref={frame}
        srcDoc={html}
        title={`Picture of ${name}`}
        aria-hidden="true"
        inert
        sandbox="allow-same-origin"
        width={WIDTH}
        height={HEIGHT}
        onLoad={paint}
        className="pointer-events-none block max-w-none origin-top-left border-0"
        style={{ transform: `scale(${scale})`, opacity: painted ? 1 : 0 }}
      />
    </span>
  );
}
