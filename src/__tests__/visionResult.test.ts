import { describe, expect, it } from "vitest";
import { mergeRecognized } from "../pages/Home/utils/visionResult";

describe("mergeRecognized", () => {
  it("adds newly recognized ingredients and reports them", () => {
    const r = mergeRecognized(["계란"], { ingredients: [" 양파 ", "계란", "두부"] }, null);
    expect(r).toEqual({ ok: true, tags: ["계란", "양파", "두부"], added: ["양파", "두부"] });
  });

  it("fails honestly when the function errors — no made-up ingredients", () => {
    const r = mergeRecognized(["계란"], null, new Error("edge function down"));
    expect(r).toEqual({ ok: false, tags: ["계란"], added: [] });
  });

  it("fails honestly when nothing was recognized", () => {
    expect(mergeRecognized(["계란"], { ingredients: [] }, null).ok).toBe(false);
    expect(mergeRecognized(["계란"], { error: "no key" }, null).ok).toBe(false);
  });
});
