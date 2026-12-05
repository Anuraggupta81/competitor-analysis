import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { SearchGroundingPanel } from "./search-grounding";

afterEach(cleanup);

describe("SearchGroundingPanel", () => {
  it("shows suggestions only in a sandboxed iframe and keeps markup out of the page", async () => {
    const untrustedMarkup = '<img src=x onerror="alert(1)">';
    const { container } = render(<SearchGroundingPanel grounding={{
      sources: [{ title: "Vendor pricing", url: "https://vendor.example/pricing" }],
      searchQueries: ["vendor alternatives"],
      searchSuggestionHtml: `<div>${untrustedMarkup}</div>`,
    }} />);

    expect(screen.getByRole("heading", { name: "Competitor search sources" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Vendor pricing/ }).getAttribute("href"))
      .toBe("https://vendor.example/pricing");
    const suggestions = screen.getByTitle("Google Search Suggestions");
    expect(suggestions.tagName).toBe("IFRAME");
    expect(suggestions.getAttribute("sandbox")).toBe("");
    expect(suggestions.getAttribute("allow")).toBeNull();
    expect(suggestions.getAttribute("srcdoc")).toContain(untrustedMarkup);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).not.toContain("onerror");

    const results = await axe.run({ include: [container], exclude: ["iframe"] }, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
    });
    expect(results.violations).toEqual([]);
  });
});
