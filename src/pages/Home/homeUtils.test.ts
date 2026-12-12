import { describe, expect, it } from "vitest";
import { pickHomeRecipes } from "./homeUtils";
import type { HomeRecipe } from "../../types/home";

function recipe(id: number | string, category: string): HomeRecipe {
  return { id, category, title: `r${id}`, author: "", avatar: "", image: "", time: "", difficulty: "", rating: 0, likes: "0", comments: 0 };
}

const samples = [recipe(1, "한식"), recipe(2, "야식")];

describe("pickHomeRecipes", () => {
  it("DB 레시피가 있으면 DB 레시피만 (예시 카드와 섞지 않음)", () => {
    const db = [recipe("a", "한식")];
    expect(pickHomeRecipes(db, samples, "전체")).toEqual({ recipes: db, isSample: false });
    expect(pickHomeRecipes(db, samples, "한식")).toEqual({ recipes: db, isSample: false });
  });

  it("DB에 해당 카테고리가 없으면 빈 목록 — 예시 카드로 채우지 않음", () => {
    expect(pickHomeRecipes([recipe("a", "한식")], samples, "야식")).toEqual({ recipes: [], isSample: false });
  });

  it("DB 레시피가 없으면 예시 카드 (isSample)", () => {
    expect(pickHomeRecipes([], samples, "전체")).toEqual({ recipes: samples, isSample: true });
    expect(pickHomeRecipes([], samples, "야식")).toEqual({ recipes: [samples[1]], isSample: true });
  });
});
