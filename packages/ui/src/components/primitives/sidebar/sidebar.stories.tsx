import type { Story } from "@ladle/react";
import {
  Boxes,
  Cog,
  FileCode,
  GitBranch,
  Globe,
  KeyRound,
  LayoutDashboard,
  LineChart,
  Rocket,
  ScrollText,
  Search,
} from "lucide-react";
import { Sidebar } from "./sidebar.js";

export default { title: "Primitives / Layout / Sidebar" };

export const PaaSDashboard: Story = () => (
  <div className="h-[720px]">
    <Sidebar className="h-full">
      <Sidebar.Header>
        <span className="bg-primary font-display text-primary-foreground grid size-8 place-items-center rounded-lg font-black">
          T
        </span>
        <div className="grid">
          <span className="font-display text-title-md leading-none">acme</span>
          <span className="text-label text-muted-foreground font-mono">production</span>
        </div>
      </Sidebar.Header>

      <Sidebar.Section>
        <Sidebar.Item icon={Search}>Search…</Sidebar.Item>
      </Sidebar.Section>

      <Sidebar.Section title="Workspace">
        <Sidebar.Item icon={LayoutDashboard} active>
          Overview
        </Sidebar.Item>
        <Sidebar.Item icon={Rocket} count={3}>
          Deployments
        </Sidebar.Item>
        <Sidebar.Item icon={GitBranch} count="2 PR">
          Preview envs
        </Sidebar.Item>
        <Sidebar.Item icon={ScrollText}>Logs</Sidebar.Item>
        <Sidebar.Item icon={LineChart}>Metrics</Sidebar.Item>
      </Sidebar.Section>

      <Sidebar.Section title="Projects">
        <Sidebar.Item icon={FileCode}>acme-api</Sidebar.Item>
        <Sidebar.Item icon={FileCode}>acme-web</Sidebar.Item>
        <Sidebar.Item icon={Boxes}>acme-worker</Sidebar.Item>
      </Sidebar.Section>

      <Sidebar.Section title="Settings">
        <Sidebar.Item icon={Globe}>Domains</Sidebar.Item>
        <Sidebar.Item icon={KeyRound}>Secrets</Sidebar.Item>
        <Sidebar.Item icon={Cog} disabled>
          Team
        </Sidebar.Item>
      </Sidebar.Section>

      <Sidebar.Footer>
        <div className="flex items-center gap-3">
          <span className="bg-accent text-accent-foreground text-label-caps grid size-8 place-items-center rounded-full font-bold">
            AA
          </span>
          <div className="grid">
            <span className="text-body-sm leading-tight font-medium">Alfredo Araujo</span>
            <span className="text-label text-muted-foreground font-mono">Plano Pro</span>
          </div>
        </div>
      </Sidebar.Footer>
    </Sidebar>
  </div>
);

export const LongText: Story = () => (
  <div className="h-80">
    <Sidebar className="h-full">
      <Sidebar.Header>
        <span className="font-display text-title-md truncate">averyveryverylongworkspacename</span>
      </Sidebar.Header>
      <Sidebar.Section title="A section with a title longer than the column">
        <Sidebar.Item icon={FileCode} count="1,204" active>
          acme-api-with-a-name-that-does-not-fit
        </Sidebar.Item>
        <Sidebar.Item asChild icon={Globe}>
          <a href="/domains">docs.a-very-long-subdomain-name.getloopscale.com</a>
        </Sidebar.Item>
      </Sidebar.Section>
      <Sidebar.Footer>
        <span className="text-label text-muted-foreground font-mono">
          alfredo.araujo+production@getloopscale.com
        </span>
      </Sidebar.Footer>
    </Sidebar>
  </div>
);
