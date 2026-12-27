import type { Story } from "@ladle/react";
import { Inbox, Plus, Rocket } from "lucide-react";
import { Button } from "../button/button.js";
import { EmptyState } from "./empty-state.js";

export default { title: "Primitives / Foundations / EmptyState" };

export const NoProjects: Story = () => (
  <EmptyState
    className="max-w-xl"
    icon={Rocket}
    title="No projects yet"
    description="Connect a GitHub repo to deploy on every push. Each pull request gets a preview."
    action={
      <Button>
        <Plus /> New project
      </Button>
    }
  />
);

export const NoMessages: Story = () => (
  <EmptyState
    className="max-w-xl"
    icon={Inbox}
    title="Start a conversation"
    description="Ask LoopZero to scaffold a feature, review a PR, or explain part of the codebase."
  />
);
