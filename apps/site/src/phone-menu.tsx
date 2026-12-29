import { Button } from "@kit/components/primitives/button/index.js";
import { Sheet } from "@kit/components/primitives/sheet/index.js";
import { Menu } from "lucide-react";
import { useState } from "react";

interface PhoneMenuProps {
  links: { label: string; href: string }[];
  className?: string;
}

export function PhoneMenu({ links, className }: PhoneMenuProps) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Sheet.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className={className}>
          <Menu aria-hidden="true" />
        </Button>
      </Sheet.Trigger>
      <Sheet.Content side="left" className="w-72 p-6" aria-describedby={undefined}>
        <Sheet.Title>LoopZero UI</Sheet.Title>
        <nav aria-label="Menu" className="flex flex-col">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="text-body-lg focus-visible:ring-ring rounded-sm py-3 focus-visible:ring-2 focus-visible:outline-none"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </Sheet.Content>
    </Sheet>
  );
}
