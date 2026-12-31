import type { Story } from "@ladle/react";
import { Bot, CalendarDays, Files, Gauge, ListChecks, Settings } from "lucide-react";
import { NavRail, type NavRailOrientation } from "./nav-rail.js";

export default { title: "Primitives / Layout / Nav rail" };

const Places = ({ orientation }: { orientation: NavRailOrientation }) => (
  <NavRail aria-label="Places" orientation={orientation}>
    <NavRail.Item icon={Bot} active>
      Bots
    </NavRail.Item>
    <NavRail.Item icon={ListChecks} count={2} countLabel="2 waiting for you">
      Tasks
    </NavRail.Item>
    <NavRail.Item icon={CalendarDays}>Schedule</NavRail.Item>
    <NavRail.Item icon={Files}>Files</NavRail.Item>
    <NavRail.Item icon={Gauge}>Usage</NavRail.Item>
    <NavRail.Spacer />
    <NavRail.Item icon={Settings}>Settings</NavRail.Item>
  </NavRail>
);

export const Column: Story = () => (
  <div className="h-[480px]">
    <Places orientation="vertical" />
  </div>
);

export const BarOnAPhone: Story = () => (
  <div className="flex h-[480px] flex-col justify-end md:flex-row md:justify-start">
    <Places orientation="responsive" />
  </div>
);
