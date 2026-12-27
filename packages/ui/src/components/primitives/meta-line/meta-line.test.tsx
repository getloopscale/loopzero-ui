import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MetaLine } from "./meta-line.js";

describe("MetaLine", () => {
  it("keeps the facts apart in the text a screen reader gets", () => {
    render(<MetaLine data-testid="meta" items={["x", "writer", "2 min"]} />);
    expect(screen.getByTestId("meta")).toHaveTextContent(/^x writer 2 min$/);
  });

  it("leaves out what is missing and keeps a zero", () => {
    render(<MetaLine data-testid="meta" items={[null, "x", false, undefined, "", 0]} />);
    expect(screen.getByTestId("meta")).toHaveTextContent(/^x 0$/);
  });

  it("takes elements as facts", () => {
    render(
      <MetaLine
        items={[
          "x",
          <a key="post" href="/post">
            The post
          </a>,
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "The post" })).toBeInTheDocument();
  });

  it("fits in the name of a button", () => {
    render(
      <button type="button">
        <MetaLine items={["CSV", "12 rows"]} />
      </button>,
    );
    expect(screen.getByRole("button", { name: "CSV 12 rows" })).toBeInTheDocument();
  });
});
