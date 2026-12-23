import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { CodeReviewPanel, type ReviewFile } from "./code-review-panel.js";

const files: ReviewFile[] = [
  {
    path: "agents/support-agent.ts",
    additions: 12,
    deletions: 3,
    diff: "--- a/agents/support-agent.ts\n+++ b/agents/support-agent.ts\n context line\n+added line\n-removed line",
  },
  {
    path: "agents/tools/lookup.ts",
    additions: 5,
    deletions: 4,
    diff: "+++ b/agents/tools/lookup.ts\n+brand new\n-old removed",
  },
];

describe("CodeReviewPanel", () => {
  it("renders a diff for every file by default", () => {
    render(<CodeReviewPanel files={files} />);
    const diffs = screen.getAllByTestId("review-file-diff");
    expect(diffs).toHaveLength(2);
  });

  it("filters to the selected file", () => {
    render(<CodeReviewPanel files={files} selectedPath="agents/tools/lookup.ts" />);
    const diffs = screen.getAllByTestId("review-file-diff");
    expect(diffs).toHaveLength(1);
    expect(diffs[0]).toHaveAttribute("data-path", "agents/tools/lookup.ts");
  });

  it("shows aggregate additions and deletions", () => {
    render(<CodeReviewPanel files={files} />);
    expect(screen.getByText("+17")).toBeInTheDocument();
    expect(screen.getByText("-7")).toBeInTheDocument();
  });

  it("parses the diff into add / del / context rows", () => {
    render(<CodeReviewPanel files={files.slice(0, 1)} />);
    expect(screen.getAllByTestId("diff-line-add").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByTestId("diff-line-del").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByTestId("diff-line-ctx").length).toBeGreaterThanOrEqual(1);
  });

  it("calls onClose when the close button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<CodeReviewPanel files={files} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: /close review/i }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("selects a file from the tree", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CodeReviewPanel files={files} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "lookup.ts" }));
    expect(onSelect).toHaveBeenCalledWith("agents/tools/lookup.ts");
  });

  it("exposes a data-slot", () => {
    const { container } = render(<CodeReviewPanel files={files} />);
    expect(container.querySelector('[data-slot="code-review-panel"]')).not.toBeNull();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<CodeReviewPanel files={files} onClose={() => {}} />);
  });
});

describe("CodeReviewPanel: states and access", () => {
  it("numbers lines from the hunk header", () => {
    render(
      <CodeReviewPanel
        files={[
          {
            path: "a.ts",
            additions: 1,
            deletions: 1,
            diff: "@@ -40,2 +40,2 @@ fn\n same\n-old\n+new\n",
          },
        ]}
      />,
    );
    expect(screen.getAllByTestId("diff-line-ctx")).toHaveLength(1);
    expect(screen.getByTestId("diff-line-ctx")).toHaveTextContent("40");
    expect(screen.getByTestId("diff-line-add")).toHaveTextContent("41");
  });

  it("puts each diff in a named region the keyboard can scroll", () => {
    render(<CodeReviewPanel files={files} />);
    expect(
      screen.getByRole("region", { name: "Changes in agents/support-agent.ts" }),
    ).toHaveAttribute("tabindex", "0");
  });

  it("marks the selected file for assistive technology", () => {
    render(<CodeReviewPanel files={files} selectedPath="agents/tools/lookup.ts" />);
    expect(screen.getByRole("button", { name: "lookup.ts" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("button", { name: "All files" })).not.toHaveAttribute("aria-current");
  });

  it("says when there is nothing to review, and when the file is not in the review", () => {
    const { rerender } = render(<CodeReviewPanel files={[]} />);
    expect(screen.getByText("No changes to review.")).toBeInTheDocument();
    rerender(<CodeReviewPanel files={files} selectedPath="gone.ts" />);
    expect(screen.getByText("gone.ts is not part of this review.")).toBeInTheDocument();
  });

  it("says why a commit failed", async () => {
    const user = userEvent.setup();
    render(
      <CodeReviewPanel
        files={files}
        onCommit={() => Promise.reject(new Error("hook rejected it"))}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Commit" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not commit: hook rejected it",
    );
  });

  it("speaks Swedish", () => {
    render(
      <I18nProvider locale="sv">
        <CodeReviewPanel files={files} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Alla filer" })).toBeInTheDocument();
  });
});
