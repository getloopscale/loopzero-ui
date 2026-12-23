import type { Story } from "@ladle/react";
import { BookOpen, Wrench } from "lucide-react";
import { ContextCard } from "./context-card.js";

export default { title: "Primitives / Files / ContextCard" };

export const Default: Story = () => (
  <div className="grid max-w-sm gap-3">
    <ContextCard title="Context" description="The tools and files this task refers to." />
    <ContextCard
      icon={Wrench}
      title="Tools used"
      description="bash · read_file · edit_file · search"
    />
    <ContextCard
      icon={BookOpen}
      title="Documentation"
      description="Project rules and conventions loaded into context."
    />
  </div>
);
