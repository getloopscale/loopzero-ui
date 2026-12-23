import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";
import { assertDistPresent } from "../support/dist-gate.js";

const root = resolve(fileURLToPath(import.meta.url), "../../..");
const support = join(root, "tests/support");
const present = existsSync(join(root, "dist/index.js"));
assertDistPresent(present, "dist/index.js");

const CASES = [
  "AgentStream",
  "AgentToolRenderer",
  "ApprovalCard",
  "BotComputerPanel",
  "BotMessage",
  "BotRoster",
  "BotRosterItem",
  "CapabilityIndicator",
  "CreatedFilesCard",
  "DiffViewer",
  "FolderContextCard",
  "IntentSelector",
  "ModelCard",
  "Pagination",
  "ToolsList",
  "UsageMeter",
  "Dialog",
  "Sheet",
  "TopNav",
];

/** What the server sends, or a rejection that carries what React said went wrong. */
const render = (name: string) =>
  promisify(execFile)(
    process.execPath,
    [
      "--conditions=react-server",
      "--import",
      join(support, "register-client-loader.mjs"),
      join(support, "render-on-server.mjs"),
      name,
    ],
    { cwd: root, env: { ...process.env, NODE_ENV: "production" } },
  );

describe.skipIf(!present)("a Server Component renders the built package", () => {
  it.concurrent.each(CASES)("%s", { timeout: 60_000 }, async (name) => {
    const { stdout } = await render(name);
    expect(stdout).toMatch(/^0:/m);
  });
});
