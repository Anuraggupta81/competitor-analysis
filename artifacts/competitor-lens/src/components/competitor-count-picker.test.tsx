import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CompetitorCountPicker } from "./competitor-count-picker";

afterEach(cleanup);

describe("CompetitorCountPicker", () => {
  it("supports labelled numeric entry and bounded plus/minus controls", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CompetitorCountPicker count={2} maximum={4} onChange={onChange} />);
    const input = screen.getByRole("spinbutton", { name: "Competitors" });
    expect(input.getAttribute("min")).toBe("1");
    expect(input.getAttribute("max")).toBe("4");

    await user.click(screen.getByRole("button", { name: "Increase competitors" }));
    expect(onChange).toHaveBeenCalledWith(3);
    await user.click(screen.getByRole("button", { name: "Decrease competitors" }));
    expect(onChange).toHaveBeenCalledWith(1);
    fireEvent.change(input, { target: { value: "4" } });
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("clamps to a maximum below the default and scans cleanly for WCAG 2.2 AA", async () => {
    const onChange = vi.fn();
    const { container } = render(<CompetitorCountPicker count={2} maximum={1} onChange={onChange} />);
    expect((screen.getByRole("spinbutton", { name: "Competitors" }) as HTMLInputElement).value).toBe("1");
    expect((screen.getByRole("button", { name: "Decrease competitors" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Increase competitors" }) as HTMLButtonElement).disabled).toBe(true);

    const results = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
    });
    expect(results.violations).toEqual([]);
  });
});
