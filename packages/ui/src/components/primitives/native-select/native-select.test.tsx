import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/a11y.js";
import { NativeSelect } from "./native-select.js";

const OPTIONS = (
  <>
    <option value="us">US East</option>
    <option value="sa">South America</option>
  </>
);

describe("NativeSelect", () => {
  it("changes a controlled value", async () => {
    const user = userEvent.setup();
    function Region() {
      const [region, setRegion] = useState("us");
      return (
        <NativeSelect
          aria-label="Region"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
        >
          {OPTIONS}
        </NativeSelect>
      );
    }
    render(<Region />);
    const select = screen.getByRole("combobox", { name: "Region" });
    await user.selectOptions(select, "South America");
    expect(select).toHaveValue("sa");
  });

  it("takes its name from a label", () => {
    render(
      <label htmlFor="region">
        Region
        <NativeSelect id="region">{OPTIONS}</NativeSelect>
      </label>,
    );
    expect(screen.getByLabelText("Region")).toHaveValue("us");
  });

  it("posts its value with the form", () => {
    render(
      <form data-testid="form">
        <NativeSelect name="region" aria-label="Region" defaultValue="sa">
          {OPTIONS}
        </NativeSelect>
      </form>,
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("region")).toBe("sa");
  });

  it("does not change while disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NativeSelect aria-label="Region" disabled onChange={onChange}>
        {OPTIONS}
      </NativeSelect>,
    );
    await user.selectOptions(screen.getByRole("combobox"), "sa");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("puts the ref on the select and the className on the wrapper", () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <NativeSelect ref={ref} aria-label="Region" className="w-auto">
        {OPTIONS}
      </NativeSelect>,
    );
    expect(ref.current).toBe(screen.getByRole("combobox"));
    expect(ref.current?.parentElement).toHaveClass("w-auto");
    expect(ref.current?.parentElement).not.toHaveClass("w-full");
  });

  it("has no a11y violations", async () => {
    await expectNoA11yViolations(<NativeSelect aria-label="Region">{OPTIONS}</NativeSelect>);
  });
});
