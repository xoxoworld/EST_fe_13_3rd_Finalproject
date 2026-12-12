import { beforeEach, describe, expect, it } from "vitest";
import { loadFridgeTags, readStoredCart, readStoredFridge } from "./localCartStore";
import { DEFAULT_FRIDGE_TAGS, type CartItem } from "./cartLogic";

const item: CartItem = {
  id: "a",
  name: "양파",
  amount: "1개",
  category: "채소/과일",
  checked: false,
  fromRecipe: "",
  createdAt: "2026-12-13T00:00:00.000Z",
};

describe("readStoredCart", () => {
  beforeEach(() => localStorage.clear());

  it("저장값이 없으면 빈 배열", () => {
    expect(readStoredCart()).toEqual([]);
  });
  it("깨진 JSON이면 빈 배열", () => {
    localStorage.setItem("recipe_shopping_cart", "{oops");
    expect(readStoredCart()).toEqual([]);
  });
  it("null·객체처럼 배열이 아닌 값이면 빈 배열 (화면 멈춤 방지)", () => {
    localStorage.setItem("recipe_shopping_cart", "null");
    expect(readStoredCart()).toEqual([]);
    localStorage.setItem("recipe_shopping_cart", '{"a":1}');
    expect(readStoredCart()).toEqual([]);
  });
  it("배열 안의 잘못된 항목은 버린다", () => {
    localStorage.setItem("recipe_shopping_cart", JSON.stringify([item, null, 3, { id: "x" }]));
    expect(readStoredCart()).toEqual([item]);
  });
});

describe("readStoredFridge / loadFridgeTags", () => {
  beforeEach(() => localStorage.clear());

  it("저장값이 없으면 null, 화면용은 기본 태그", () => {
    expect(readStoredFridge()).toBeNull();
    expect(loadFridgeTags()).toEqual([...DEFAULT_FRIDGE_TAGS]);
  });
  it("저장된 배열은 문자열만 그대로", () => {
    localStorage.setItem("recipe_fridge_tags", '["우유", 1, null]');
    expect(loadFridgeTags()).toEqual(["우유"]);
  });
  it("null·깨진 값이면 기본 태그", () => {
    localStorage.setItem("recipe_fridge_tags", "null");
    expect(loadFridgeTags()).toEqual([...DEFAULT_FRIDGE_TAGS]);
    localStorage.setItem("recipe_fridge_tags", "{oops");
    expect(loadFridgeTags()).toEqual([...DEFAULT_FRIDGE_TAGS]);
  });
  it("기본 태그 반환값을 수정해도 상수는 그대로", () => {
    loadFridgeTags().push("x");
    expect(DEFAULT_FRIDGE_TAGS).toHaveLength(6);
  });
});
