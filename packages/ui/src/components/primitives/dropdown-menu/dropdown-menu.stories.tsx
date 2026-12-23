import type { Story } from "@ladle/react";
import { Edit, Trash2, User } from "lucide-react";
import { DropdownMenu } from "./dropdown-menu.js";

export default { title: "Primitives / Overlays / DropdownMenu" };

export const Default: Story = () => (
  <DropdownMenu>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      Open menu
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Item>Edit</DropdownMenu.Item>
      <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Item>Delete</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu>
);

export const WithLabel: Story = () => (
  <DropdownMenu>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      Actions
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Label>Project</DropdownMenu.Label>
      <DropdownMenu.Item>Rename</DropdownMenu.Item>
      <DropdownMenu.Item>Transfer ownership</DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Label>Danger</DropdownMenu.Label>
      <DropdownMenu.Item>Delete project</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu>
);

export const WithIcons: Story = () => (
  <DropdownMenu>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      Open
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Item>
        <Edit aria-hidden="true" className="size-3.5" />
        Edit
      </DropdownMenu.Item>
      <DropdownMenu.Item>
        <User aria-hidden="true" className="size-3.5" />
        Manage members
      </DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Item>
        <Trash2 aria-hidden="true" className="size-3.5" />
        Delete
        <DropdownMenu.Shortcut>⌘⌫</DropdownMenu.Shortcut>
      </DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu>
);

export const WithCheckboxItems: Story = () => (
  <DropdownMenu>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      View options
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.CheckboxItem checked>Show toolbar</DropdownMenu.CheckboxItem>
      <DropdownMenu.CheckboxItem>Show sidebar</DropdownMenu.CheckboxItem>
      <DropdownMenu.CheckboxItem>Full screen</DropdownMenu.CheckboxItem>
    </DropdownMenu.Content>
  </DropdownMenu>
);

export const WithDisabledItem: Story = () => (
  <DropdownMenu>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      Open
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Item>Available action</DropdownMenu.Item>
      <DropdownMenu.Item disabled>Disabled action</DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Item>Another action</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu>
);

export const LongList: Story = () => (
  <DropdownMenu defaultOpen modal={false}>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      Move to
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="start">
      <DropdownMenu.Item>
        projects/averyveryverylongunbrokenidentifier/with/a/path/that/does/not/wrap
      </DropdownMenu.Item>
      {Array.from({ length: 40 }, (_, i) => `Project ${i + 1}`).map((name) => (
        <DropdownMenu.Item key={name}>{name}</DropdownMenu.Item>
      ))}
    </DropdownMenu.Content>
  </DropdownMenu>
);

export const Submenu: Story = () => (
  <DropdownMenu defaultOpen modal={false}>
    <DropdownMenu.Trigger className="border-border/60 text-body-sm rounded-md border px-3 py-1.5 font-sans">
      Move to
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="start" className="min-w-40">
      <DropdownMenu.Sub defaultOpen>
        <DropdownMenu.SubTrigger>Workspace</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent className="min-w-40">
          <DropdownMenu.Item>acme-staging</DropdownMenu.Item>
          <DropdownMenu.Item>acme-production</DropdownMenu.Item>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
      <DropdownMenu.Item>Archive</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu>
);
