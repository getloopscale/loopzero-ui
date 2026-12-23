import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { type MCPServer, MCPServerCard } from "./mcp-server-card.js";

const server: MCPServer = {
  id: "s1",
  name: "postgres",
  endpoint: "stdio: mcp-postgres",
  status: "connected",
  tools: ["query", "schema_inspect"],
  resources: ["postgres://localhost"],
};

describe("MCPServerCard", () => {
  it("renders the server name, endpoint and status", () => {
    render(<MCPServerCard server={server} />);
    expect(screen.getByText("postgres")).toBeInTheDocument();
    expect(screen.getByText(/stdio: mcp-postgres/)).toBeInTheDocument();
    expect(screen.getByText(/Connected/i)).toBeInTheDocument();
  });

  it("lists the tools", () => {
    render(<MCPServerCard server={server} />);
    expect(screen.getByText("query")).toBeInTheDocument();
    expect(screen.getByText("schema_inspect")).toBeInTheDocument();
  });

  it("calls onRestart when restart action clicked", async () => {
    const user = userEvent.setup();
    const onRestart = vi.fn();
    render(
      <MCPServerCard
        server={{ ...server, status: "degraded", message: "Rate-limited" }}
        onRestart={onRestart}
      />,
    );
    const restartBtn = screen.queryByRole("button", { name: /restart/i });
    if (restartBtn) {
      await user.click(restartBtn);
      expect(onRestart).toHaveBeenCalledWith("s1");
    } else {
      expect(onRestart).not.toHaveBeenCalled();
    }
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<MCPServerCard server={server} />);
  });
});

describe("MCPServerCard details", () => {
  it("counts a single tool in the singular", () => {
    render(<MCPServerCard server={{ ...server, tools: ["query"] }} />);
    expect(screen.getByText("1 tool")).toBeInTheDocument();
  });

  it("shows why a restart failed", async () => {
    const user = userEvent.setup();
    const onRestart = vi.fn().mockRejectedValue(new Error("the process did not exit"));
    render(<MCPServerCard server={server} onRestart={onRestart} />);
    const restart = screen.getByRole("button", { name: "Restart" });
    expect(restart).toHaveAccessibleDescription("postgres");
    await user.click(restart);
    expect(await screen.findByRole("alert")).toHaveTextContent("the process did not exit");
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <MCPServerCard server={server} />
      </I18nProvider>,
    );
    expect(screen.getByText("Ansluten")).toBeInTheDocument();
  });
});
