import type { Story } from "@ladle/react";
import { GitBranch, Rocket } from "lucide-react";
import { Badge } from "../badge/badge.js";
import { Button } from "../button/button.js";
import { Card } from "./card.js";

export default { title: "Primitives / Foundations / Card" };

export const Basic: Story = () => (
  <Card className="max-w-md">
    <Card.Header>
      <Card.Title>acme-api</Card.Title>
      <Card.Description>Production · main</Card.Description>
    </Card.Header>
    <Card.Body>
      <p className="text-body-sm text-muted-foreground">
        v1.2.0 deployed 2 hours ago. Last build succeeded in 24s.
      </p>
    </Card.Body>
    <Card.Footer>
      <Button variant="ghost" size="sm">
        View logs
      </Button>
      <Button size="sm">Redeploy</Button>
    </Card.Footer>
  </Card>
);

export const ProjectListing: Story = () => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
    {[
      { name: "acme-api", branch: "main", status: "success", version: "v1.2.0" },
      { name: "acme-web", branch: "main", status: "primary", version: "v0.9.3" },
      { name: "acme-worker", branch: "feature/queue", status: "warning", version: "v0.4.1" },
      { name: "acme-cli", branch: "main", status: "destructive", version: "—" },
    ].map((p) => (
      <Card key={p.name} className="hover:shadow-glow transition-shadow">
        <Card.Header>
          <div className="flex items-center justify-between gap-3">
            <Card.Title>{p.name}</Card.Title>
            <Badge variant={p.status as never}>
              <Badge.Dot
                tone={p.status as never}
                pulse={p.status === "primary" || p.status === "warning"}
              />
              {p.status === "success"
                ? "Live"
                : p.status === "primary"
                  ? "Building"
                  : p.status === "warning"
                    ? "Queued"
                    : "Failed"}
            </Badge>
          </div>
          <Card.Description className="flex items-center gap-2 font-mono">
            <GitBranch className="size-3 shrink-0" /> {p.branch}
          </Card.Description>
        </Card.Header>
        <Card.Body className="text-code-sm text-muted-foreground font-mono">{p.version}</Card.Body>
        <Card.Footer>
          <Button variant="ghost" size="sm">
            Logs
          </Button>
          <Button size="sm">
            <Rocket /> Deploy
          </Button>
        </Card.Footer>
      </Card>
    ))}
  </div>
);

export const LongText: Story = () => (
  <Card className="max-w-sm">
    <Card.Header>
      <Card.Title>averyveryverylongunbrokenidentifier/with/a/path/that/does/not/wrap</Card.Title>
      <Card.Description>
        feature/averyveryverylongunbrokenbranchname-that-does-not-wrap
      </Card.Description>
    </Card.Header>
    <Card.Body>sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</Card.Body>
    <Card.Footer>
      <Button variant="ghost" size="sm">
        View the deployment logs
      </Button>
      <Button size="sm">Roll back to this version</Button>
    </Card.Footer>
  </Card>
);

export const Selectable: Story = () => (
  <Card asChild size="sm">
    <button type="button" className="w-full max-w-sm p-4 text-left">
      The whole card is a button
    </button>
  </Card>
);
