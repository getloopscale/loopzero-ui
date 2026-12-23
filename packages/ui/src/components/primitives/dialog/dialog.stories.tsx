import type { Story } from "@ladle/react";
import { ShieldAlert, Trash2 } from "lucide-react";
import { Button } from "../button/button.js";
import { Dialog } from "./dialog.js";

export default { title: "Primitives / Foundations / Dialog" };

export const DeleteConfirmation: Story = () => (
  <Dialog>
    <Dialog.Trigger asChild>
      <Button variant="destructive">
        <Trash2 /> Delete project
      </Button>
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Delete acme-api?</Dialog.Title>
        <Dialog.Description>
          This action is irreversible. All deployments, logs and secrets will be permanently
          removed.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>
        <p>
          Type <code className="bg-muted rounded-sm px-1 font-mono">acme-api</code> to confirm.
        </p>
      </Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Button variant="destructive">Delete forever</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);

export const PermissionRequest: Story = () => (
  <Dialog>
    <Dialog.Trigger asChild>
      <Button>
        <ShieldAlert /> Request file access
      </Button>
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>
          Allow LoopZero to modify files in{" "}
          <code className="text-primary">~/Downloads/captures</code>?
        </Dialog.Title>
        <Dialog.Description>
          Includes all files and subfolders. LoopZero will be able to read, edit and delete files
          permanently, and may share contents with third-party tools it connects to.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Dialog.Close asChild>
          <Button variant="ghost">Allow once</Button>
        </Dialog.Close>
        <Button>Always allow</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);

export const LongContent: Story = () => (
  <Dialog defaultOpen>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>
          Allow writes to ~/Downloads/averyveryverylongunbrokenidentifier/with/a/path.tsx?
        </Dialog.Title>
        <Dialog.Description>
          The dialog scrolls when it is taller than the screen.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Body className="grid gap-3">
        {Array.from(
          { length: 24 },
          (_, i) => `Step ${i + 1}: the agent asks before it runs this.`,
        ).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Button>Allow</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);
