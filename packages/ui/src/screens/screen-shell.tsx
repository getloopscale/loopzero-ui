import { Menu } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "../components/primitives/button/index.js";
import { Sheet } from "../components/primitives/sheet/index.js";
import { Sidebar } from "../components/primitives/sidebar/index.js";
import { TopNav } from "../components/primitives/topnav/index.js";
import { cn } from "../lib/cn.js";
import type { IconComponent } from "../lib/types.js";

/** The LoopScale mark. */
function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-6 shrink-0" aria-hidden="true">
      <path
        d="M20,18 A8,8 0 0 1 4,18 A12,12 0 0 1 28,18"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
      <circle cx="12" cy="18" r="2.6" className="fill-primary" />
    </svg>
  );
}

export interface NavSection {
  title?: string;
  items: { label: string; icon?: IconComponent }[];
}

interface ScreenSidebarProps {
  title: string;
  subtitle?: string;
  sections: NavSection[];
  /** Label of the item selected first. */
  current: string;
  className?: string;
  /** Fires after an item is picked. */
  onNavigate?: () => void;
}

function ScreenSidebar({
  title,
  subtitle,
  sections,
  current,
  className,
  onNavigate,
}: ScreenSidebarProps) {
  const [active, setActive] = useState(current);
  return (
    <Sidebar className={className} aria-label="Workspace">
      <Sidebar.Header>
        <Mark />
        <div className="grid min-w-0">
          <span className="text-body-md truncate font-medium">{title}</span>
          {subtitle ? (
            <span className="text-muted-foreground truncate font-mono text-xs">{subtitle}</span>
          ) : null}
        </div>
      </Sidebar.Header>
      {sections.map((section) => (
        <Sidebar.Section key={section.title ?? "main"} title={section.title}>
          {section.items.map(({ label, icon }) => (
            <Sidebar.Item
              key={label}
              icon={icon}
              active={label === active}
              title={label}
              onClick={() => {
                setActive(label);
                onNavigate?.();
              }}
            >
              {label}
            </Sidebar.Item>
          ))}
        </Sidebar.Section>
      ))}
      <Sidebar.Footer>
        <div className="flex items-center gap-3">
          <span
            className="bg-muted grid size-8 shrink-0 place-items-center rounded-full text-xs font-medium"
            aria-hidden="true"
          >
            JD
          </span>
          <span className="text-body-md truncate">Jane Doe</span>
        </div>
      </Sidebar.Footer>
    </Sidebar>
  );
}

const MODES = [
  { value: "chat", label: "Chat" },
  { value: "infra", label: "Infra" },
  { value: "code", label: "Code" },
];

export type ScreenView = "main" | "panel";

interface ScreenShellProps {
  sidebar: Omit<ScreenSidebarProps, "className" | "onNavigate">;
  initialMode: string;
  /** Left of the app bar, on wide windows only. */
  breadcrumbs?: ReactNode;
  /** Right of the app bar. */
  actions?: ReactNode;
  children: ReactNode;
  /** Stays below the scrolling content. */
  composer?: ReactNode;
  /** Second pane: beside the content on wide windows, behind a switch on narrow ones. */
  panel?: ReactNode;
  panelWidth?: "inspector" | "half";
  /** Labels of the switch that narrow windows show. */
  viewLabels?: Record<ScreenView, string>;
  view?: ScreenView;
  onViewChange?: (view: ScreenView) => void;
}

/**
 * Frame shared by the composed screens. It fills the window, only the content scrolls, and the
 * composer is always in reach. Below `lg` the sidebar moves into a sheet; below `xl` the second pane
 * takes turns with the content.
 */
export function ScreenShell({
  sidebar,
  initialMode,
  breadcrumbs,
  actions,
  children,
  composer,
  panel,
  panelWidth = "inspector",
  viewLabels = { main: "Conversation", panel: "Details" },
  view = "main",
  onViewChange,
}: ScreenShellProps) {
  const [mode, setMode] = useState(initialMode);
  const [menuOpen, setMenuOpen] = useState(false);
  const gutter = "mx-auto w-full max-w-3xl px-4 sm:px-6";

  return (
    <div className="bg-background text-foreground flex h-dvh overflow-hidden">
      <ScreenSidebar {...sidebar} className="hidden shrink-0 lg:flex" />

      <main className="flex min-w-0 flex-1 flex-col">
        <TopNav className="shrink-0 px-4 sm:px-6">
          <TopNav.Left>
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <Sheet.Trigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden">
                  <Menu />
                </Button>
              </Sheet.Trigger>
              <Sheet.Content side="left" className="w-72 gap-0 p-0" aria-describedby={undefined}>
                <Sheet.Title className="sr-only">Menu</Sheet.Title>
                <ScreenSidebar
                  {...sidebar}
                  className="w-full border-r-0"
                  onNavigate={() => setMenuOpen(false)}
                />
              </Sheet.Content>
            </Sheet>
            {breadcrumbs ? <div className="hidden min-w-0 xl:block">{breadcrumbs}</div> : null}
          </TopNav.Left>
          <TopNav.Center className="flex flex-none">
            <TopNav.ModeSwitcher value={mode} onChange={setMode} options={MODES} />
          </TopNav.Center>
          <TopNav.Right>{actions}</TopNav.Right>
        </TopNav>

        {panel ? (
          <div className="border-border/40 flex shrink-0 justify-center border-b py-2 xl:hidden">
            <TopNav.ModeSwitcher
              ariaLabel="View"
              value={view}
              onChange={(next) => onViewChange?.(next === "panel" ? "panel" : "main")}
              options={[
                { value: "main", label: viewLabels.main },
                { value: "panel", label: viewLabels.panel },
              ]}
            />
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1">
          <section
            aria-label={viewLabels.main}
            className={cn(
              "min-w-0 flex-1 flex-col xl:flex",
              panel && view === "panel" ? "hidden" : "flex",
            )}
          >
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className={cn(gutter, "flex min-h-full flex-col gap-6 py-6")}>{children}</div>
            </div>
            {composer ? <div className={cn(gutter, "shrink-0 pt-2 pb-4")}>{composer}</div> : null}
          </section>
          {panel ? (
            <section
              aria-label={viewLabels.panel}
              className={cn(
                "border-border/40 min-w-0 flex-1 flex-col overflow-y-auto xl:flex xl:border-l",
                panelWidth === "inspector" && "xl:w-80 xl:flex-none",
                view === "panel" ? "flex" : "hidden",
              )}
            >
              {panel}
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}

/** Drops the card look of an inspector section, so a divider separates it from the next. */
export const INSPECTOR_SECTION =
  "rounded-none border-0 bg-transparent p-4 [&_h3]:font-medium [&_h3]:text-body-md";
