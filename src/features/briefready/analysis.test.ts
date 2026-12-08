import { describe, expect, it } from "vitest";
import { createAnalysis, generateBrief, restaurantRequest } from "./analysis";
describe("Requirement integrity", () => {
  it("rejects an empty request", () => {
    expect(() => createAnalysis("  ")).toThrow();
  });
  it("preserves the exact original request", () => {
    expect(createAnalysis(restaurantRequest).request).toBe(restaurantRequest);
  });
  it("preserves whitespace from the submitted request", () => {
    expect(createAnalysis(`  ${restaurantRequest}\n`).request).toBe(`  ${restaurantRequest}\n`);
  });
  it("confirms the four restaurant requirements with original evidence", () => {
    const a = createAnalysis(restaurantRequest);
    expect(a.confirmed.map((r) => r.title)).toEqual([
      "Restaurant website",
      "Menu exploration",
      "Customer contact",
      "Modern, attractive design",
    ]);
    for (const r of a.confirmed) {
      expect(r.quote).toBeTruthy();
      expect(restaurantRequest.includes(r.quote ?? "not present")).toBe(true);
    }
  });
  it("keeps online ordering out of confirmed scope", () => {
    const a = createAnalysis(restaurantRequest);
    expect(a.confirmed.some((r) => /ordering/i.test(r.title))).toBe(false);
    expect(a.missing.some((r) => r.title === "Online ordering")).toBe(true);
  });
  it("does not infer restaurant requirements for a student system", () => {
    const a = createAnalysis("Develop a student management system.");
    expect(a.missing.some((r) => /menu|restaurant|ordering/i.test(r.title))).toBe(false);
    expect(a.confirmed.map((r) => r.title)).toEqual(["Student management system"]);
  });
  it("keeps unresolved information explicitly to be confirmed", () => {
    expect(generateBrief(createAnalysis(restaurantRequest))).toContain(
      "What is your expected launch date? — To be confirmed",
    );
  });
  it("does not convert a checked question without an answer into confirmation", () => {
    const a = createAnalysis(restaurantRequest);
    a.questions = a.questions.map((q) => ({ ...q, resolved: true }));
    expect(generateBrief(a)).toContain(
      "Should the website support online food ordering? — To be confirmed",
    );
  });
});
