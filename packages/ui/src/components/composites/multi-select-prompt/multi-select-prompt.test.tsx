import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { OTHER_OPTION_VALUE } from "../../../lib/prompt.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { MultiSelectPrompt } from "./multi-select-prompt.js";

const OPTIONS = [
  { value: "auto", label: "Auto-scaling", description: "Scale on demand" },
  { value: "spot", label: "Spot instances", description: "Cheaper, interruptible" },
  { value: "reserved", label: "Reserved", description: "Committed capacity" },
];

describe("MultiSelectPrompt", () => {
  it("renders the question, badge, and every option as a checkbox", () => {
    render(
      <MultiSelectPrompt question="Which capacity options?" badge="Scaling" options={OPTIONS} />,
    );
    expect(screen.getByText("Which capacity options?")).toBeInTheDocument();
    expect(screen.getByText("Scaling")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Auto-scaling/ })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Spot instances/ })).toBeInTheDocument();
  });

  it("toggles a value on and off via clicks", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<MultiSelectPrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("checkbox", { name: /Spot instances/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["spot"]);
    await user.click(screen.getByRole("checkbox", { name: /Spot instances/ }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("accumulates multiple selections", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<MultiSelectPrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("checkbox", { name: /Auto-scaling/ }));
    await user.click(screen.getByRole("checkbox", { name: /Reserved/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["auto", "reserved"]);
  });

  it("toggles the Nth option when its number key is pressed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<MultiSelectPrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    await user.tab();
    onValueChange.mockClear();
    await user.keyboard("2");
    expect(onValueChange).toHaveBeenLastCalledWith(["spot"]);
  });

  it("includes the Other free-text in the onConfirm payload", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<MultiSelectPrompt question="q" options={OPTIONS} allowOther onConfirm={onConfirm} />);
    await user.click(screen.getByRole("checkbox", { name: /Other/ }));
    await user.type(screen.getByRole("textbox", { name: /Other/i }), "burstable");
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(onConfirm).toHaveBeenCalledWith({
      values: ["__loopzero_other__"],
      otherText: "burstable",
    });
  });

  it("shows a preview block for each selected option", async () => {
    const user = userEvent.setup();
    const withPreview = [
      { value: "a", label: "Option A", preview: "PREVIEW-A" },
      { value: "b", label: "Option B", preview: "PREVIEW-B" },
    ];
    render(<MultiSelectPrompt question="q" options={withPreview} defaultValue={["a"]} />);
    expect(screen.getByText("PREVIEW-A")).toBeInTheDocument();
    expect(screen.queryByText("PREVIEW-B")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: /Option B/ }));
    expect(screen.getByText("PREVIEW-A")).toBeInTheDocument();
    expect(screen.getByText("PREVIEW-B")).toBeInTheDocument();
  });

  it("fires onConfirm with the selected values and onCancel", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <MultiSelectPrompt
        question="q"
        options={OPTIONS}
        defaultValue={["auto", "reserved"]}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(onConfirm).toHaveBeenCalledWith({ values: ["auto", "reserved"] });
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("disables Confirm until at least one option is selected", () => {
    render(<MultiSelectPrompt question="q" options={OPTIONS} onConfirm={() => undefined} />);
    expect(screen.getByRole("button", { name: /confirm/i })).toBeDisabled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <MultiSelectPrompt
        question="Which capacity options?"
        badge="Scaling"
        options={OPTIONS}
        allowOther
        onConfirm={() => undefined}
        onCancel={() => undefined}
      />,
    );
  });
});

describe("MultiSelectPrompt in use", () => {
  it("keeps the typed answer when sending it fails", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(<MultiSelectPrompt question="q" options={OPTIONS} allowOther onConfirm={onConfirm} />);
    await user.click(screen.getByRole("checkbox", { name: "Other" }));
    await user.type(screen.getByRole("textbox"), "canary");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your answer was not sent: offline");
    expect(screen.getByRole("textbox")).toHaveValue("canary");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("takes no change while the answer is on its way", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onConfirm = vi.fn(() => new Promise<void>(() => undefined));
    render(
      <MultiSelectPrompt
        question="q"
        options={OPTIONS}
        onValueChange={onValueChange}
        onConfirm={onConfirm}
      />,
    );
    const [first, second] = screen.getAllByRole("checkbox");
    await user.click(first as HTMLElement);
    onValueChange.mockClear();
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByRole("status")).toHaveTextContent("Sending your answer");
    await user.click(second as HTMLElement);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await user.keyboard("2");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("leaves shortcuts such as Ctrl+1 to the browser", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<MultiSelectPrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    await user.tab();
    onValueChange.mockClear();
    await user.keyboard("{Control>}2{/Control}{Meta>}2{/Meta}{Alt>}2{/Alt}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("says that there are no options", () => {
    render(<MultiSelectPrompt question="q" options={[]} />);
    expect(screen.getByText("No options to choose from")).toBeInTheDocument();
  });

  it("says how many options it needs until they are picked", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelectPrompt question="q" options={OPTIONS} minSelected={2} onConfirm={() => {}} />,
    );
    expect(screen.getByText("Select at least 2 options.")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /Spot/ }));
    await user.click(screen.getByRole("checkbox", { name: /Reserved/ }));
    expect(screen.queryByText("Select at least 2 options.")).toBeNull();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <MultiSelectPrompt question="q" options={OPTIONS} allowOther onConfirm={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("checkbox", { name: "Annat" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bekräfta" })).toBeInTheDocument();
  });
});

describe("MultiSelectPrompt with an answer of the person's own", () => {
  it("waits for the text, then confirms with Enter", () => {
    const onConfirm = vi.fn();
    render(
      <MultiSelectPrompt
        question="Color?"
        options={[{ value: "red", label: "Red" }]}
        allowOther
        defaultValue={[OTHER_OPTION_VALUE]}
        onConfirm={onConfirm}
      />,
    );
    const field = screen.getByRole("textbox");
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "Blue" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onConfirm).toHaveBeenCalledWith({ values: [OTHER_OPTION_VALUE], otherText: "Blue" });
  });
});
