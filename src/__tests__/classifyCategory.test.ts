import { describe, expect, it } from "vitest";
import { classifyCategory } from "../features/cart/cartLogic";

describe("classifyCategory", () => {
  it.each([
    ["고추장", "양념/오일"],
    ["다진마늘", "양념/오일"],
    ["굴소스", "양념/오일"],
    ["고춧가루", "양념/오일"],
  ])("puts seasoning %s under 양념/오일, not the ingredient it contains", (name, expected) => {
    expect(classifyCategory(name)).toBe(expected);
  });

  it.each([
    ["고추", "채소/과일"],
    ["마늘", "채소/과일"],
    ["양배추", "채소/과일"],
    ["연어", "수산/해산물"],
    ["굴", "수산/해산물"],
    ["계란", "정육/계란"],
    ["우유", "가공/유제품/기타"],
  ])("keeps %s in its own corner", (name, expected) => {
    expect(classifyCategory(name)).toBe(expected);
  });
});
