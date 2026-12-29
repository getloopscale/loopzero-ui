import type { ThemeMode } from "@kit/themes/index.js";

export interface PreviewTheme {
  kind: "preview-theme";
  theme: string;
  mode: ThemeMode;
}

export interface PreviewSize {
  kind: "preview-size";
  height: number;
}

function readMessage(event: MessageEvent, kind: string): unknown {
  if (event.origin !== window.location.origin) return null;
  return event.data?.kind === kind ? event.data : null;
}

export const readThemeMessage = (event: MessageEvent) =>
  readMessage(event, "preview-theme") as PreviewTheme | null;

export const readSizeMessage = (event: MessageEvent) =>
  readMessage(event, "preview-size") as PreviewSize | null;
