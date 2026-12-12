import type { CartItem } from "./cartLogic";

// 장바구니 · 냉장고 저장소 (비로그인: localStorage, 로그인: Supabase)
/**
 * 계약: saveCart/saveFridge는 호출자가 직렬화해야 한다 (진행 중 저장이 끝난 뒤 최신 스냅샷만 저장).
 * Supabase 구현은 upsert + delete 두 요청이라 겹치면 삭제한 항목이 되살아날 수 있다.
 */
export interface CartStore {
  loadCart(): Promise<CartItem[]>;
  saveCart(items: CartItem[]): Promise<void>;
  loadFridge(): Promise<string[]>;
  saveFridge(tags: string[]): Promise<void>;
}
