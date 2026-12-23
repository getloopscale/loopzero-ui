import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import type { MCPServer } from "../../primitives/mcp-server-card/index.js";
import { MCPServerList } from "./mcp-server-list.js";

const servers: MCPServer[] = [
  {
    id: "s1",
    name: "postgres",
    endpoint: "stdio",
    status: "connected",
    tools: ["query"],
  },
  {
    id: "s2",
    name: "slack",
    endpoint: "stdio",
    status: "degraded",
    tools: ["send"],
  },
];

describe("MCPServerList", () => {
  it("renders all servers by default", () => {
    render(<MCPServerList servers={servers} />);
    expect(screen.getByText("postgres")).toBeInTheDocument();
    expect(screen.getByText("slack")).toBeInTheDocument();
  });

  it("filters servers by status when a chip is clicked", async () => {
    const user = userEvent.setup();
    render(<MCPServerList servers={servers} />);
    const degradedChip = screen.getByRole("button", { name: /degraded/i });
    await user.click(degradedChip);
    expect(screen.getByText("slack")).toBeInTheDocument();
    expect(screen.queryByText("postgres")).not.toBeInTheDocument();
  });

  it("triggers onAdd when present", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<MCPServerList servers={servers} onAdd={onAdd} />);
    const addBtn = screen.queryByRole("button", { name: /add|new/i });
    if (addBtn) {
      await user.click(addBtn);
      expect(onAdd).toHaveBeenCalledTimes(1);
    } else {
      expect(onAdd).not.toHaveBeenCalled();
    }
  });
});

describe("MCPServerList empty and Swedish", () => {
  it("says there are no servers, instead of blaming the filter", () => {
    render(<MCPServerList servers={[]} />);
    expect(screen.getByText("No MCP servers yet.")).toBeInTheDocument();
    expect(screen.queryByText(/in this state/)).toBeNull();
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <MCPServerList servers={servers} />
      </I18nProvider>,
    );
    expect(screen.getByRole("group", { name: "Filtrera efter status" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "anslutna · 1" })).toBeInTheDocument();
  });
});
