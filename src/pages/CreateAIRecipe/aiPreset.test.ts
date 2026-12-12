import { describe, expect, it } from "vitest";
import { readPresetIngredients } from "./aiPreset";

describe("readPresetIngredients", () => {
  it("홈 냉장고에서 넘긴 재료를 그대로 읽는다", () => {
    expect(readPresetIngredients({ ingredients: ["계란", "양파"] })).toEqual(["계란", "양파"]);
  });
  it("공백 정리, 빈 값·중복·문자열 아닌 값 제거", () => {
    expect(readPresetIngredients({ ingredients: [" 계란 ", "", "계란", 3, null, "두부"] })).toEqual(["계란", "두부"]);
  });
  it("state가 없거나 모양이 다르면 빈 배열 (다른 페이지에서 들어온 경우)", () => {
    expect(readPresetIngredients(null)).toEqual([]);
    expect(readPresetIngredients(undefined)).toEqual([]);
    expect(readPresetIngredients({ from: "/" })).toEqual([]);
    expect(readPresetIngredients({ ingredients: "계란" })).toEqual([]);
  });
});
