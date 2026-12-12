import { DEFAULT_FRIDGE_TAGS, type CartItem } from "./cartLogic";
import type { CartStore } from "./cartStore";

export const CART_STORAGE_KEY = "recipe_shopping_cart";
export const FRIDGE_STORAGE_KEY = "recipe_fridge_tags";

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

function write(storage: Storage, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`localStorage 저장 실패 (${key}):`, err);
  }
}

/**
 * 사용자가 실제로 저장한 냉장고 태그만 읽는다. 저장값이 없거나 깨졌으면 null.
 * (loadFridge는 화면용으로 기본 태그를 채워 반환하므로 로그인 병합에는 이 함수를 쓴다)
 */
export function readStoredFridge(storage: Storage = localStorage): string[] | null {
  const tags = readArray(storage, FRIDGE_STORAGE_KEY);
  return tags ? tags.filter((t): t is string => typeof t === "string") : null;
}

export function createLocalCartStore(storage: Storage = localStorage): CartStore {
  return {
    async loadCart() {
      return (readArray(storage, CART_STORAGE_KEY) as CartItem[] | null) ?? [];
    },
    async saveCart(items) {
      write(storage, CART_STORAGE_KEY, items);
    },
    async loadFridge() {
      return readStoredFridge(storage) ?? [...DEFAULT_FRIDGE_TAGS];
    },
    async saveFridge(tags) {
      write(storage, FRIDGE_STORAGE_KEY, tags);
    },
  };
}
