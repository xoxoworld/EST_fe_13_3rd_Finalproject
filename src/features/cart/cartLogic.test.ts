import { describe, expect, it } from "vitest";
import {
  addFridgeTags,
  classifyCategory,
  DEFAULT_FRIDGE_TAGS,
  mergeIntoCart,
  parseIngredientText,
  type CartItem,
} from "./cartLogic";

let seq = 0;
const fixedDeps = {
  makeId: () => `id-${++seq}`,
  now: () => "2026-12-13T00:00:00.000Z",
};

function item(partial: Partial<CartItem>): CartItem {
  return {
    id: "x",
    name: "",
    amount: "",
    category: "가공/유제품/기타",
    checked: false,
    fromRecipe: "",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  };
}

describe("classifyCategory", () => {
  it.each([
    ["대파", "채소/과일"],
    ["삼겹살", "정육/계란"],
    ["새우", "수산/해산물"],
    ["간장", "양념/오일"],
    ["우유", "가공/유제품/기타"],
  ] as const)("%s → %s", (name, expected) => {
    expect(classifyCategory(name)).toBe(expected);
  });
});

describe("parseIngredientText", () => {
  it("글머리표와 수량을 분리한다", () => {
    expect(parseIngredientText("• 양파 1개")).toEqual({ name: "양파", amount: "1개" });
  });
  it("괄호 설명을 제거한다", () => {
    expect(parseIngredientText("두부(부침용) 1모")).toEqual({ name: "두부", amount: "1모" });
  });
  it("수량이 없으면 amount는 빈 문자열", () => {
    expect(parseIngredientText("소금")).toEqual({ name: "소금", amount: "" });
  });
});

describe("mergeIntoCart", () => {
  it("같은 이름의 미완료 항목은 수량을 이어붙여 하나로 합친다", () => {
    const { items, addedCount } = mergeIntoCart([], ["양파 1개", "양파 2개"], "볶음밥", fixedDeps);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      name: "양파",
      amount: "1개, 2개",
      category: "채소/과일",
      checked: false,
      fromRecipe: "볶음밥",
      createdAt: "2026-12-13T00:00:00.000Z",
    });
    expect(addedCount).toBe(1);
  });

  it("이미 구매 체크된 같은 재료가 있으면 새 항목으로 추가한다", () => {
    const prev = [item({ id: "a", name: "양파", checked: true })];
    const { items, addedCount } = mergeIntoCart(prev, ["양파"], "", fixedDeps);
    expect(items).toHaveLength(2);
    expect(items[0].checked).toBe(false);
    expect(addedCount).toBe(1);
  });

  it("이름 비교는 대소문자를 무시한다", () => {
    const { items } = mergeIntoCart([], [{ name: "Egg" }, "egg"], "", fixedDeps);
    expect(items).toHaveLength(1);
  });

  it("새 항목은 목록 앞에 추가된다", () => {
    const prev = [item({ id: "a", name: "우유" })];
    const { items } = mergeIntoCart(prev, ["대파"], "", fixedDeps);
    expect(items.map((i) => i.name)).toEqual(["대파", "우유"]);
  });

  it("객체 입력의 quantity와 category를 사용한다", () => {
    const { items } = mergeIntoCart([], [{ name: "치즈", quantity: "2장", category: "정육/계란" }], "", fixedDeps);
    expect(items[0]).toMatchObject({ name: "치즈", amount: "2장", category: "정육/계란" });
  });

  it("빈 이름은 무시한다", () => {
    const { items, addedCount } = mergeIntoCart([], ["", "  "], "", fixedDeps);
    expect(items).toEqual([]);
    expect(addedCount).toBe(0);
  });

  it("원본 배열을 변경하지 않는다", () => {
    const prev = [item({ id: "a", name: "양파", amount: "1개" })];
    mergeIntoCart(prev, ["양파 2개"], "", fixedDeps);
    expect(prev[0].amount).toBe("1개");
  });
});

describe("addFridgeTags", () => {
  it("공백 제거, 빈 값·중복 제외, 순서 유지", () => {
    expect(addFridgeTags(["계란"], [" 계란 ", "우유", "", "우유"])).toEqual({ tags: ["계란", "우유"], added: 1 });
  });
  it("기본 냉장고 태그는 6개", () => {
    expect(DEFAULT_FRIDGE_TAGS).toEqual(["계란", "양파", "대파", "김치", "두부", "닭가슴살"]);
  });
});
