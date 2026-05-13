import type { Story } from "@ladle/react";
import { LoopCodeShell } from "./loopcode-shell.js";

/**
 * LoopCode Shell — the canonical reference for the desktop app.
 *
 * The whole shell lives in `./loopcode-shell.tsx` so both this story and the
 * playground app (`playground/`) consume the same source of truth.
 */
export default { title: "Screens / LoopCode Shell" };

export const Default: Story = () => (
  <div className="dark -m-12 h-[860px]">
    <LoopCodeShell />
  </div>
);

export const StartingInChat: Story = () => (
  <div className="dark -m-12 h-[860px]">
    <LoopCodeShell initialMode="chat" />
  </div>
);

export const StartingInCowork: Story = () => (
  <div className="dark -m-12 h-[860px]">
    <LoopCodeShell initialMode="cowork" />
  </div>
);
