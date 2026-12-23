import type { Story } from "@ladle/react";
import { Rocket } from "lucide-react";
import { Badge } from "../components/primitives/badge/index.js";
import { Button } from "../components/primitives/button/index.js";
import { Card } from "../components/primitives/card/index.js";
import { Input } from "../components/primitives/input/index.js";
import { builtinThemes } from "./index.js";
import { ThemeProvider } from "./theme-provider.js";
import { ThemeSwitcher } from "./theme-switcher.js";

export default { title: "Themes / ThemeSwitcher" };

const Showcase = () => (
  <div className="grid min-w-0 gap-6 [overflow-wrap:anywhere]">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h1 className="font-display text-display-md tracking-tight">Theme preview</h1>
        <p className="text-body-md text-muted-foreground">
          Swap themes from the picker on the right. State persists in localStorage.
        </p>
      </div>
      <ThemeSwitcher />
    </header>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card>
        <Card.Header>
          <Card.Title>Primary CTA</Card.Title>
          <Card.Description>Uses --primary + --shadow-glow on hover.</Card.Description>
        </Card.Header>
        <Card.Body>
          <Input placeholder="some input field" />
        </Card.Body>
        <Card.Footer>
          <Button variant="secondary">Cancel</Button>
          <Button>
            <Rocket /> Deploy
          </Button>
        </Card.Footer>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>Status palette</Card.Title>
          <Card.Description>Semantic colors react to the active theme.</Card.Description>
        </Card.Header>
        <Card.Body>
          <div className="flex flex-wrap gap-2">
            <Badge variant="primary">
              <Badge.Dot tone="primary" pulse /> Building
            </Badge>
            <Badge variant="success">
              <Badge.Dot tone="success" /> Deployed
            </Badge>
            <Badge variant="warning">
              <Badge.Dot tone="warning" pulse /> Queued
            </Badge>
            <Badge variant="destructive">
              <Badge.Dot tone="destructive" /> Failed
            </Badge>
            <Badge variant="accent">Beta</Badge>
          </div>
        </Card.Body>
      </Card>
    </div>

    <Card>
      <Card.Header>
        <Card.Title>Typography</Card.Title>
        <Card.Description>--font-display, --font-body, --font-mono swap together.</Card.Description>
      </Card.Header>
      <Card.Body>
        <div className="grid min-w-0 gap-2">
          <p className="font-display text-display-md">Display heading sample</p>
          <p className="text-body-md">
            Body — Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua.
          </p>
          <p className="text-code-md font-mono">$ loopzero deploy api web worker</p>
        </div>
      </Card.Body>
    </Card>
  </div>
);

export const AllThemes: Story = () => (
  <ThemeProvider themes={builtinThemes} storageKey={null}>
    <Showcase />
  </ThemeProvider>
);
