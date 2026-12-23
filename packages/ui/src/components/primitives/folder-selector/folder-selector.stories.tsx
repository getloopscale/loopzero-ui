import type { Story } from "@ladle/react";
import { FolderSelector } from "./folder-selector.js";

export default { title: "Primitives / Chat / FolderSelector" };

export const Sizes: Story = () => (
  <div className="grid max-w-xl gap-3">
    <FolderSelector path="C:\Users\dev\Downloads\capturas" />
    <FolderSelector path="~/Code/getloopscale/loopzero-desktop" />
    <FolderSelector compact path="~/Downloads" />
  </div>
);

export const EmptyDisabledAndLong: Story = () => (
  <div className="grid max-w-sm justify-items-start gap-3">
    <FolderSelector path="" />
    <FolderSelector path="~/Downloads" disabled />
    <FolderSelector path="/home/dev/projects/company/platform/services/payments/internal/reconciliation" />
  </div>
);
