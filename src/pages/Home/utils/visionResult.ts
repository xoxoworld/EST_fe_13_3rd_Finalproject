export type VisionMerge = { ok: boolean; tags: string[]; added: string[] };

/**
 * Edge Function(recognize-ingredients) 응답을 냉장고 태그에 합칩니다.
 * 인식에 실패하면 임의의 재료를 넣지 않고 ok: false를 돌려줍니다.
 */
export function mergeRecognized(tags: string[], data: unknown, error: unknown): VisionMerge {
  const list = (data as { ingredients?: unknown } | null)?.ingredients;
  const names = !error && Array.isArray(list)
    ? list.filter((v): v is string => typeof v === "string").map((v) => v.trim()).filter(Boolean)
    : [];
  if (names.length === 0) return { ok: false, tags, added: [] };

  const next = [...tags];
  const added: string[] = [];
  for (const name of names) {
    if (!next.includes(name)) {
      next.push(name);
      added.push(name);
    }
  }
  return { ok: true, tags: next, added };
}
