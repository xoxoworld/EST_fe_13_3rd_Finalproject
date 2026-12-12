import { DEFAULT_FRIDGE_TAGS, type CartItem } from "./cartLogic";

// 장보기 · AI 냉장고 localStorage 키 (기존 키 유지)
export const CART_STORAGE_KEY = "recipe_shopping_cart";
export const FRIDGE_STORAGE_KEY = "recipe_fridge_tags";

// 저장값을 배열로 읽는다. 없거나 깨졌거나 배열이 아니면 null.
function readArray(storage: Storage, key: string): unknown[] | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && typeof v.name === "string" && typeof v.category === "string";
}

// 저장된 장바구니. 이상한 값은 버리고, 없으면 빈 배열.
export function readStoredCart(storage: Storage = localStorage): CartItem[] {
  return (readArray(storage, CART_STORAGE_KEY) ?? []).filter(isCartItem);
}

// 사용자가 실제로 저장한 냉장고 태그. 저장값이 없거나 깨졌으면 null.
export function readStoredFridge(storage: Storage = localStorage): string[] | null {
  const tags = readArray(storage, FRIDGE_STORAGE_KEY);
  return tags ? tags.filter((t): t is string => typeof t === "string") : null;
}

// 화면에 보여줄 냉장고 태그. 저장값이 없으면 기본 태그.
export function loadFridgeTags(storage: Storage = localStorage): string[] {
  return readStoredFridge(storage) ?? [...DEFAULT_FRIDGE_TAGS];
}
