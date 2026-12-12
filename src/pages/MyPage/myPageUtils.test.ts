import { describe, expect, it } from "vitest";
import { toEditPreset } from "./myPageUtils";

describe("toEditPreset", () => {
  it("마이페이지에서 비공개로 바꾼 레시피는 수정 화면에서도 비공개", () => {
    // 원본 행은 공개(ispublic: true)였지만 카드에서 비공개로 전환한 상태
    const card = { id: 1, title: "김치찌개", ispublic: true, isPublic: false, views: 0, likes: 0, image: "" };
    expect(toEditPreset(card).ispublic).toBe(false);
  });

  it("레시피 컬럼을 그대로 전달", () => {
    const card = { id: 2, title: "t", summary: "s", cuisine: "한식", steps: [], isPublic: true, views: 0, likes: 0, image: "" };
    expect(toEditPreset(card)).toMatchObject({ id: 2, title: "t", summary: "s", cuisine: "한식", steps: [], ispublic: true });
  });
});
