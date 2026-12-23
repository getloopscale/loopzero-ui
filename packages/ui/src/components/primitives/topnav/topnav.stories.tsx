import type { Story } from "@ladle/react";
import { Bell, GitBranch, Settings } from "lucide-react";
import { useState } from "react";
import { Badge } from "../badge/badge.js";
import { Button } from "../button/button.js";
import { TopNav } from "./topnav.js";

export default { title: "Primitives / Layout / TopNav" };

export const Default: Story = () => {
  const [mode, setMode] = useState("infra");
  return (
    <div>
      <TopNav>
        <TopNav.Left>
          <TopNav.Breadcrumbs
            items={[
              { label: "acme", href: "#" },
              { label: "acme-api", href: "#" },
              { label: "Deployments" },
            ]}
          />
        </TopNav.Left>
        <TopNav.Center>
          <TopNav.ModeSwitcher
            value={mode}
            onChange={setMode}
            options={[
              { value: "chat", label: "Chat" },
              { value: "infra", label: "Infra" },
              { value: "code", label: "Code" },
            ]}
          />
        </TopNav.Center>
        <TopNav.Right>
          <Badge variant="success" className="hidden sm:inline-flex">
            <Badge.Dot tone="success" pulse /> production · main
          </Badge>
          <Button size="icon" variant="ghost" aria-label="Branch">
            <GitBranch />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Notifications">
            <Bell />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Settings">
            <Settings />
          </Button>
        </TopNav.Right>
      </TopNav>
    </div>
  );
};

export const LongTrail: Story = () => (
  <TopNav>
    <TopNav.Left>
      <TopNav.Breadcrumbs
        items={[
          { label: "acme-organisation-with-a-long-name", href: "#" },
          { label: "acme-api-production-europe", href: "#" },
          { label: "dep_01hv9x3k2m7q8r5t6w0y1z4a5b" },
        ]}
      />
    </TopNav.Left>
  </TopNav>
);
