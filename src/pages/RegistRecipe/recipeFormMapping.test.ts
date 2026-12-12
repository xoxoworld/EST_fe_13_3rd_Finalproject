import { describe, expect, it } from "vitest";
import {
  DEFAULT_PUBLISH_OPTIONS,
  emptyFormData,
  formDataToRecipeRow,
  recipeRowToFormData,
  toFormIngredients,
} from "./recipeFormMapping";

const row = {
  title: "김치볶음밥",
  summary: "간단 한 끼",
  cuisine: "한식",
  cooking_time: "15분 이내",
  difficulty: "쉬움",
  servings: "2인분",
  tags: ["간편"],
  diets: "해당없음",
  ingredients: [{ name: "김치" }],
  steps: [{ description: "볶는다", image: "a.png" }, { description: "담는다" }],
  thumbnail_url: "t.png",
};

describe("recipeRowToFormData / formDataToRecipeRow", () => {
  it("비공개 레시피는 불러온 뒤 다시 저장해도 비공개", () => {
    const form = recipeRowToFormData({ ...row, ispublic: false });
    expect(form.publishOptions.isPublic).toBe(false);
    expect(formDataToRecipeRow(form).ispublic).toBe(false);
  });

  it("ispublic이 없으면 공개", () => {
    expect(recipeRowToFormData(row).publishOptions.isPublic).toBe(true);
  });

  it("DB 컬럼을 폼 필드로 매핑하고 왕복 시 보존", () => {
    const form = recipeRowToFormData({ ...row, ispublic: true });
    expect(form).toMatchObject({
      title: "김치볶음밥",
      description: "간단 한 끼",
      category: "한식",
      cookingTime: "15분 이내",
      difficulty: "쉬움",
      servings: "2인분",
      tags: ["간편"],
      diet_goal: "해당없음",
      thumbnail_url: "t.png",
      images: ["a.png"],
    });
    expect(formDataToRecipeRow(form)).toMatchObject({
      title: "김치볶음밥",
      summary: "간단 한 끼",
      cuisine: "한식",
      cooking_time: "15분 이내",
      difficulty: "쉬움",
      servings: "2인분",
      tags: ["간편"],
      diets: "해당없음",
      steps: row.steps,
      thumbnail_url: "t.png",
      ispublic: true,
    });
  });

  it("빈 행은 기본값", () => {
    expect(recipeRowToFormData({})).toEqual(emptyFormData());
    expect(emptyFormData()).toMatchObject({
      category: "한식",
      cookingTime: "10분 이내",
      difficulty: "초간단",
      servings: "1인분",
      diet_goal: "해당없음",
      publishOptions: DEFAULT_PUBLISH_OPTIONS,
    });
    expect(DEFAULT_PUBLISH_OPTIONS).toEqual({
      isPublic: true,
      allowAiRecommendation: true,
      allowCommentsAndReviews: true,
    });
  });
});

describe("대체 재료 결합", () => {
  const withIngredients = (ingredients: ReturnType<typeof toFormIngredients>) => ({
    ...emptyFormData(),
    ingredients,
  });

  it("대체 가능 재료는 이름(대체) 형태로 저장", () => {
    const out = formDataToRecipeRow(
      withIngredients([{ id: "1", name: "버터", isSubstitutable: true, substituteName: "마가린" }]),
    );
    expect(out.ingredients[0].name).toBe("버터(마가린)");
  });

  it("이미 결합된 이름은 중복 결합하지 않음", () => {
    const out = formDataToRecipeRow(
      withIngredients([{ id: "1", name: "버터(마가린)", isSubstitutable: true, substituteName: "마가린" }]),
    );
    expect(out.ingredients[0].name).toBe("버터(마가린)");
  });

  it("대체 불가면 그대로", () => {
    const out = formDataToRecipeRow(
      withIngredients([{ id: "1", name: "버터", isSubstitutable: false, substituteName: "마가린" }]),
    );
    expect(out.ingredients[0].name).toBe("버터");
  });
});

describe("toFormIngredients", () => {
  it("문자열·객체 재료를 폼 형식으로 정규화", () => {
    expect(toFormIngredients(["양파", { name: "닭", isSubstitutable: 1, substituteName: "두부" }])).toEqual([
      { id: "item-1", name: "양파", isSubstitutable: false, substituteName: "" },
      { id: "item-2", name: "닭", isSubstitutable: true, substituteName: "두부" },
    ]);
  });
});
