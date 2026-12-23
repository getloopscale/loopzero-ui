import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/i18n-provider.js";
import { OTHER_OPTION_VALUE } from "../../../lib/prompt.js";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { ChoicePrompt } from "./choice-prompt.js";

const OPTIONS = [
  { value: "blue-green", label: "Blue-green", description: "Zero downtime, 2x infra cost" },
  { value: "rolling", label: "Rolling", description: "Gradual, no cost spike" },
  { value: "recreate", label: "Recreate", description: "Cheapest, brief downtime" },
];

describe("ChoicePrompt", () => {
  it("renders the question, badge, and every option label + description", () => {
    render(
      <ChoicePrompt
        question="Which deploy strategy?"
        badge="Deploy"
        description="Pick how the new version rolls out."
        options={OPTIONS}
      />,
    );
    expect(screen.getByText("Which deploy strategy?")).toBeInTheDocument();
    expect(screen.getByText("Deploy")).toBeInTheDocument();
    expect(screen.getByText("Pick how the new version rolls out.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Blue-green/ })).toBeInTheDocument();
    expect(screen.getByText("Zero downtime, 2x infra cost")).toBeInTheDocument();
  });

  it("calls onValueChange with the option value when an option is clicked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ChoicePrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: /Rolling/ }));
    expect(onValueChange).toHaveBeenCalledWith("rolling");
  });

  it("selects the Nth option when its number key is pressed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ChoicePrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    // Move focus into the card (Tab lands on the radiogroup), then press "2".
    await user.tab();
    onValueChange.mockClear();
    await user.keyboard("2");
    expect(onValueChange).toHaveBeenCalledWith("rolling");
  });

  it("does not hijack number keys typed into the Other text field", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChoicePrompt question="q" options={OPTIONS} allowOther onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("radio", { name: /Other/ }));
    onValueChange.mockClear();
    const input = screen.getByRole("textbox", { name: /Other/i });
    await user.type(input, "3 replicas");
    // Typing "3" inside the field must not re-select option #3.
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("3 replicas");
  });

  it("reveals the Other free-text input only after the Other option is selected", async () => {
    const user = userEvent.setup();
    const onOtherTextChange = vi.fn();
    render(
      <ChoicePrompt
        question="q"
        options={OPTIONS}
        allowOther
        onOtherTextChange={onOtherTextChange}
      />,
    );
    expect(screen.queryByRole("textbox", { name: /Other/i })).toBeNull();
    await user.click(screen.getByRole("radio", { name: /Other/ }));
    const input = screen.getByRole("textbox", { name: /Other/i });
    await user.type(input, "canary");
    expect(onOtherTextChange).toHaveBeenLastCalledWith("canary");
  });

  it("shows the selected option's preview in a side-by-side pane", async () => {
    const user = userEvent.setup();
    const withPreview = [
      { value: "a", label: "Option A", preview: "PREVIEW-A" },
      { value: "b", label: "Option B", preview: "PREVIEW-B" },
    ];
    render(<ChoicePrompt question="q" options={withPreview} defaultValue="a" />);
    expect(screen.getByText("PREVIEW-A")).toBeInTheDocument();
    expect(screen.queryByText("PREVIEW-B")).toBeNull();
    await user.click(screen.getByRole("radio", { name: /Option B/ }));
    expect(screen.getByText("PREVIEW-B")).toBeInTheDocument();
  });

  it("fires onConfirm with the selected value and onCancel on the respective buttons", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ChoicePrompt
        question="q"
        options={OPTIONS}
        defaultValue="rolling"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(onConfirm).toHaveBeenCalledWith({ value: "rolling" });
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("includes the typed Other text in the onConfirm payload", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ChoicePrompt question="q" options={OPTIONS} allowOther onConfirm={onConfirm} />);
    await user.click(screen.getByRole("radio", { name: /Other/ }));
    await user.type(screen.getByRole("textbox", { name: /Other/i }), "spot fleet");
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(onConfirm).toHaveBeenCalledWith({
      value: "__loopzero_other__",
      otherText: "spot fleet",
    });
  });

  it("disables Confirm until something is selected", () => {
    render(<ChoicePrompt question="q" options={OPTIONS} onConfirm={() => undefined} />);
    expect(screen.getByRole("button", { name: /confirm/i })).toBeDisabled();
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(
      <ChoicePrompt
        question="Which deploy strategy?"
        badge="Deploy"
        options={OPTIONS}
        allowOther
        onConfirm={() => undefined}
        onCancel={() => undefined}
      />,
    );
  });
});

describe("ChoicePrompt in use", () => {
  it("keeps the typed answer when sending it fails", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(<ChoicePrompt question="q" options={OPTIONS} allowOther onConfirm={onConfirm} />);
    await user.click(screen.getByRole("radio", { name: "Other" }));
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
      <ChoicePrompt
        question="q"
        options={OPTIONS}
        onValueChange={onValueChange}
        onConfirm={onConfirm}
      />,
    );
    const [first, second] = screen.getAllByRole("radio");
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
    render(<ChoicePrompt question="q" options={OPTIONS} onValueChange={onValueChange} />);
    await user.tab();
    onValueChange.mockClear();
    await user.keyboard("{Control>}2{/Control}{Meta>}2{/Meta}{Alt>}2{/Alt}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("says that there are no options", () => {
    render(<ChoicePrompt question="q" options={[]} />);
    expect(screen.getByText("No options to choose from")).toBeInTheDocument();
  });

  it("speaks Swedish inside a Swedish provider", () => {
    render(
      <I18nProvider locale="sv">
        <ChoicePrompt question="q" options={OPTIONS} allowOther onConfirm={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("radio", { name: "Annat" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bekräfta" })).toBeInTheDocument();
  });
});

describe("ChoicePrompt with an answer of the person's own", () => {
  it("waits for the text, then confirms with Enter", () => {
    const onConfirm = vi.fn();
    render(
      <ChoicePrompt
        question="Color?"
        options={[{ value: "red", label: "Red" }]}
        allowOther
        defaultValue={OTHER_OPTION_VALUE}
        onConfirm={onConfirm}
      />,
    );
    const field = screen.getByRole("textbox");
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "Blue" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onConfirm).toHaveBeenCalledWith({ value: OTHER_OPTION_VALUE, otherText: "Blue" });
  });
});
