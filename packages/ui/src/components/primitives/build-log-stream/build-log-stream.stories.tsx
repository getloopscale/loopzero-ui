import type { Story } from "@ladle/react";
import { useEffect, useState } from "react";
import { BuildLogStream, type LogLine } from "./build-log-stream.js";

export default { title: "Primitives / Code / BuildLogStream" };

const lines: LogLine[] = [
  {
    id: "1",
    timestamp: "10:01:32",
    level: "info",
    message: "preparing build environment",
    source: "loopzero",
  },
  {
    id: "2",
    timestamp: "10:01:33",
    level: "info",
    message: "fetching dependencies",
    source: "pnpm",
  },
  {
    id: "3",
    timestamp: "10:01:35",
    level: "debug",
    message: "resolved 247 packages",
    source: "pnpm",
  },
  { id: "4", timestamp: "10:01:38", level: "info", message: "running typecheck", source: "tsc" },
  {
    id: "5",
    timestamp: "10:01:42",
    level: "warn",
    message: "deprecated: legacy ssr flag",
    source: "tsc",
  },
  { id: "6", timestamp: "10:01:44", level: "success", message: "types ok", source: "tsc" },
  { id: "7", timestamp: "10:01:46", level: "info", message: "running build", source: "tsup" },
  {
    id: "8",
    timestamp: "10:01:51",
    level: "success",
    message: "ESM bundle 13.03 KB",
    source: "tsup",
  },
  {
    id: "9",
    timestamp: "10:01:53",
    level: "info",
    message: "uploading artifact",
    source: "loopzero",
  },
  {
    id: "10",
    timestamp: "10:01:55",
    level: "info",
    message: "starting rolling deploy",
    source: "k8s",
  },
  {
    id: "11",
    timestamp: "10:01:58",
    level: "success",
    message: "deploy succeeded · 24s total",
    source: "loopzero",
  },
];

export const Full: Story = () => (
  <div className="w-full max-w-3xl">
    <BuildLogStream lines={lines} />
  </div>
);

export const WithError: Story = () => (
  <div className="w-full max-w-3xl">
    <BuildLogStream
      lines={[
        ...lines.slice(0, 6),
        {
          id: "x1",
          timestamp: "10:01:48",
          level: "error",
          message: "ENOSPC: no space left on device",
          source: "tsup",
        },
        {
          id: "x2",
          timestamp: "10:01:49",
          level: "error",
          message: "build aborted",
          source: "loopzero",
        },
      ]}
    />
  </div>
);

export const States: Story = () => (
  <div className="grid w-full max-w-3xl gap-4">
    <BuildLogStream lines={[]} height="80px" />
    <BuildLogStream lines={lines} visibleLevels={new Set(["error"])} height="80px" />
    <BuildLogStream lines={lines} maxLines={3} filterable={false} height="160px" />
  </div>
);

/** One line every 300 ms, with the last one kept in view. */
export const Following: Story = () => {
  const [count, setCount] = useState(20);
  useEffect(() => {
    const timer = setInterval(() => setCount((before) => Math.min(before + 1, 200)), 300);
    return () => clearInterval(timer);
  }, []);
  const arrived = Array.from({ length: count }, (_, index) => ({
    id: String(index),
    timestamp: "10:01:49",
    level: "info" as const,
    message: `Step ${index + 1}`,
  }));
  return <BuildLogStream lines={arrived} follow height="200px" />;
};
