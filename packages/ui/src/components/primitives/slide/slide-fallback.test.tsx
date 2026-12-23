import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../../../lib/i18n/index.js";
import { Slide } from "./slide.js";

vi.mock("./parse.js", () => ({
  parseSlide: () => Promise.reject(new Error("Cannot find package 'remark-parse'")),
}));

describe("Slide when its Markdown cannot be parsed", () => {
  it("shows the source and reports the reason", async () => {
    const onValidationError = vi.fn();
    render(<Slide markdown="# Plan for Q3" onValidationError={onValidationError} />);
    expect(await screen.findByText("# Plan for Q3")).toBeInTheDocument();
    await waitFor(() =>
      expect(onValidationError).toHaveBeenCalledWith([
        expect.objectContaining({ message: "Cannot find package 'remark-parse'" }),
      ]),
    );
  });

  it("is named in the locale of the app", () => {
    render(
      <I18nProvider locale="sv">
        <Slide markdown="# Plan" />
      </I18nProvider>,
    );
    expect(screen.getByRole("region", { name: "Bild" })).toBeInTheDocument();
  });
});
