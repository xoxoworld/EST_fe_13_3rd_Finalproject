import { beforeEach, describe, expect, it } from "vitest";
import { createLocalCartStore, readStoredFridge } from "./localCartStore";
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

describe("createLocalCartStore", () => {
  beforeEach(() => localStorage.clear());

  it("깨진 JSON이면 빈 장바구니와 기본 냉장고 태그", async () => {
    localStorage.setItem("recipe_shopping_cart", "{oops");
    localStorage.setItem("recipe_fridge_tags", "{oops");
    const store = createLocalCartStore();
    expect(await store.loadCart()).toEqual([]);
    expect(await store.loadFridge()).toEqual([...DEFAULT_FRIDGE_TAGS]);
  });

  it("배열이 아닌 값도 기본값", async () => {
    localStorage.setItem("recipe_shopping_cart", '{"a":1}');
    localStorage.setItem("recipe_fridge_tags", '"계란"');
    const store = createLocalCartStore();
    expect(await store.loadCart()).toEqual([]);
    expect(await store.loadFridge()).toEqual([...DEFAULT_FRIDGE_TAGS]);
  });

  it("기존 키로 저장하고 다시 읽는다", async () => {
    const store = createLocalCartStore();
    await store.saveCart([item]);
    await store.saveFridge(["우유"]);
    expect(JSON.parse(localStorage.getItem("recipe_shopping_cart") ?? "")).toEqual([item]);
    expect(await store.loadCart()).toEqual([item]);
    expect(await store.loadFridge()).toEqual(["우유"]);
  });

  it("기본 태그 반환값을 수정해도 상수는 바뀌지 않는다", async () => {
    const tags = await createLocalCartStore().loadFridge();
    tags.push("x");
    expect(DEFAULT_FRIDGE_TAGS).toHaveLength(6);
  });
});

describe("readStoredFridge", () => {
  beforeEach(() => localStorage.clear());

  it("저장된 키가 없으면 null (기본 태그와 구분)", () => {
    expect(readStoredFridge()).toBeNull();
  });
  it("저장된 배열은 그대로", () => {
    localStorage.setItem("recipe_fridge_tags", '["우유"]');
    expect(readStoredFridge()).toEqual(["우유"]);
  });
  it("깨진 값이면 null", () => {
    localStorage.setItem("recipe_fridge_tags", "{oops");
    expect(readStoredFridge()).toBeNull();
  });
});
