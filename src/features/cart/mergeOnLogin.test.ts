import { describe, expect, it } from "vitest";
import { mergeCarts, mergeFridge } from "./mergeOnLogin";
import type { CartItem } from "./cartLogic";

function item(partial: Partial<CartItem>): CartItem {
  return {
    id: "x",
    name: "",
    amount: "",
    category: "가공/유제품/기타",
    checked: false,
    fromRecipe: "",
    createdAt: "2026-12-13T00:00:00.000Z",
    ...partial,
  };
}

describe("mergeCarts", () => {
  it("같은 미완료 재료는 계정 쪽 항목에 수량을 합친다", () => {
    const local = [item({ id: "l1", name: "양파", amount: "1개", category: "채소/과일" })];
    const remote = [item({ id: "r1", name: "양파", amount: "2개", category: "채소/과일" }), item({ id: "r2", name: "우유" })];
    const merged = mergeCarts(local, remote);
    expect(merged).toHaveLength(2);
    expect(merged.find((i) => i.name === "양파")).toMatchObject({ id: "r1", amount: "2개, 1개" });
  });

  it("계정에 없는 로컬 항목은 그대로(체크 상태·id 포함) 추가", () => {
    const local = [item({ id: "l1", name: "두부", amount: "1모", checked: true })];
    const merged = mergeCarts(local, [item({ id: "r1", name: "우유" })]);
    expect(merged).toContainEqual(local[0]);
    expect(merged).toHaveLength(2);
  });

  it("같은 id는 한 번만", () => {
    const shared = item({ id: "same", name: "버터" });
    expect(mergeCarts([shared], [shared])).toEqual([shared]);
  });

  it("둘 다 비어 있으면 빈 배열", () => {
    expect(mergeCarts([], [])).toEqual([]);
  });
});

describe("mergeFridge", () => {
  it("계정 태그 뒤에 로컬에만 있는 태그를 붙인다", () => {
    expect(mergeFridge(["우유", "계란"], ["계란"])).toEqual(["계란", "우유"]);
  });
});

describe("mergeFridge — 로컬 저장값이 없을 때", () => {
  it("로컬에 저장된 태그가 없으면(null) 계정 태그 그대로 — 기본 태그를 되살리지 않음", () => {
    expect(mergeFridge(null, ["계란"])).toEqual(["계란"]);
  });
});
