import { addFridgeTags, type CartItem } from "./cartLogic";

/**
 * 로그인 시 비로그인 상태에서 담아둔 장바구니(local)를 계정 장바구니(remote)에 합친다.
 * - 계정 목록의 순서를 유지한다.
 * - 같은 이름(대소문자 무시)의 미완료 항목은 수량을 ", "로 이어붙인다.
 * - 나머지 로컬 항목은 그대로 뒤에 추가한다 (같은 id는 한 번만).
 */
export function mergeCarts(local: CartItem[], remote: CartItem[]): CartItem[] {
  const merged = [...remote];
  const ids = new Set(remote.map((i) => i.id));

  for (const item of local) {
    if (ids.has(item.id)) continue;

    const idx = item.checked
      ? -1
      : merged.findIndex((m) => !m.checked && m.name.toLowerCase() === item.name.toLowerCase());

    if (idx !== -1) {
      const existing = merged[idx];
      merged[idx] = {
        ...existing,
        amount: item.amount ? `${existing.amount ? existing.amount + ", " : ""}${item.amount}` : existing.amount,
      };
    } else {
      merged.push(item);
      ids.add(item.id);
    }
  }

  return merged;
}

// local은 readStoredFridge() 결과 — null이면(저장값 없음) 계정 태그를 그대로 사용
export function mergeFridge(local: string[] | null, remote: string[]): string[] {
  return local ? addFridgeTags(remote, local).tags : [...remote];
}
