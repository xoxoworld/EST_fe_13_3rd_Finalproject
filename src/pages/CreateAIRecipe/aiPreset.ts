// 다른 페이지(홈 AI 냉장고 털기)에서 /ai 로 넘어올 때 함께 전달하는 값
export interface AiRecipePreset {
  ingredients?: string[];
}

// location.state 에서 미리 채울 재료를 안전하게 읽는다.
export function readPresetIngredients(state: unknown): string[] {
  if (typeof state !== "object" || state === null) return [];
  const raw = (state as { ingredients?: unknown }).ingredients;
  if (!Array.isArray(raw)) return [];

  const result: string[] = [];
  for (const value of raw) {
    if (typeof value !== "string") continue;
    const name = value.trim();
    if (name && !result.includes(name)) result.push(name);
  }
  return result;
}
