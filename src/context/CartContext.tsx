import { createContext, useContext, useState, useEffect, useMemo, useCallback, type ReactNode } from "react";
import { useNotification } from "./NotificationContext";
import {
  addFridgeTags,
  DEFAULT_FRIDGE_TAGS,
  mergeIntoCart,
  type CartCategory,
  type CartInput,
  type CartItem,
} from "../features/cart/cartLogic";

// 기존 import 경로 호환
export { classifyCategory, parseIngredientText } from "../features/cart/cartLogic";
export type { CartCategory, CartItem } from "../features/cart/cartLogic";

const STORAGE_KEY = "recipe_shopping_cart";
const FRIDGE_TAGS_KEY = "recipe_fridge_tags";

export interface AddItemInput {
  name: string;
  amount?: string;
  category?: CartCategory;
  fromRecipe?: string;
}

export interface CartContextValue {
  cartItems: CartItem[];
  totalCount: number;
  completedCount: number;
  pendingCount: number;
  addItem: (input: AddItemInput) => void;
  addMultipleItems: (items?: CartInput[], fromRecipeName?: string) => void;
  toggleItemChecked: (id: string) => void;
  removeItem: (id: string) => void;
  clearCompleted: () => void;
  clearAll: () => void;
  moveToFridge: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { showNotification } = useNotification();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 로컬스토리지 자동 동기화
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch (err) {
      console.warn("Cart localStorage save error:", err);
    }
  }, [cartItems]);

  // 1. 단일 아이템 추가
  const addItem = useCallback(
    ({ name, amount = "", category, fromRecipe = "" }: AddItemInput) => {
      const preview = mergeIntoCart([], [{ name, amount, category }], fromRecipe);
      if (preview.items.length === 0) return;
      const finalName = preview.items[0].name;

      setCartItems((prev) => mergeIntoCart(prev, [{ name, amount, category }], fromRecipe).items);

      showNotification(`'${finalName}' 식재료를 장바구니에 담았습니다! 🛒`, "success");
    },
    [showNotification],
  );

  // 2. 복수 아이템 일괄 추가 (레시피 재료, AI 쇼핑리스트, 주간 식단)
  const addMultipleItems = useCallback(
    (items: CartInput[] = [], fromRecipeName = "") => {
      if (!Array.isArray(items) || items.length === 0) return;

      setCartItems((prev) => mergeIntoCart(prev, items, fromRecipeName).items);

      showNotification(`장바구니에 ${items.length}개의 재료가 담겼습니다! 🛒`, "success");
    },
    [showNotification],
  );

  // 3. 구매 완료 체크박스 토글
  const toggleItemChecked = useCallback((id: string) => {
    setCartItems((prev) => prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  }, []);

  // 4. 아이템 삭제
  const removeItem = useCallback(
    (id: string) => {
      setCartItems((prev) => prev.filter((item) => item.id !== id));
      showNotification("항목을 삭제했습니다.", "info");
    },
    [showNotification],
  );

  // 5. 구매 완료된 항목만 일괄 삭제
  const clearCompleted = useCallback(() => {
    setCartItems((prev) => prev.filter((item) => !item.checked));
    showNotification("구매 완료된 항목을 모두 정리했습니다.", "info");
  }, [showNotification]);

  // 6. 전체 비우기
  const clearAll = useCallback(() => {
    setCartItems([]);
    showNotification("장바구니를 모두 비웠습니다.", "info");
  }, [showNotification]);

  // 7. 🌟 스마트 연계: 구매 완료된 재료 ➔ 'AI 냉장고'로 자동 입고!
  const moveToFridge = useCallback(() => {
    const checkedItems = cartItems.filter((i) => i.checked);
    if (checkedItems.length === 0) {
      showNotification("구매 완료 체크된 재료가 없습니다. 먼저 구매한 재료를 체크해 주세요!", "warning");
      return;
    }

    try {
      // 기존 냉장고 태그 로드
      const savedFridge = localStorage.getItem(FRIDGE_TAGS_KEY);
      const existingTags: string[] = savedFridge ? JSON.parse(savedFridge) : [...DEFAULT_FRIDGE_TAGS];

      const { tags } = addFridgeTags(
        existingTags,
        checkedItems.map((item) => item.name),
      );

      localStorage.setItem(FRIDGE_TAGS_KEY, JSON.stringify(tags));

      // 장바구니에서 완료된 항목 정리
      setCartItems((prev) => prev.filter((item) => !item.checked));

      showNotification(
        `장보기 완료! 구매한 재료 ${checkedItems.length}개가 'AI 냉장고 털기'에 자동 입고되었습니다. ❄️`,
        "success",
      );
    } catch (err) {
      console.warn("Move to fridge error:", err);
    }
  }, [cartItems, showNotification]);

  // 통계 수치
  const totalCount = cartItems.length;
  const completedCount = cartItems.filter((i) => i.checked).length;
  const pendingCount = totalCount - completedCount;

  const value = useMemo<CartContextValue>(
    () => ({
      cartItems,
      totalCount,
      completedCount,
      pendingCount,
      addItem,
      addMultipleItems,
      toggleItemChecked,
      removeItem,
      clearCompleted,
      clearAll,
      moveToFridge,
    }),
    [
      cartItems,
      totalCount,
      completedCount,
      pendingCount,
      addItem,
      addMultipleItems,
      toggleItemChecked,
      removeItem,
      clearCompleted,
      clearAll,
      moveToFridge,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart는 CartProvider 내부에서 사용해야 합니다.");
  }
  return context;
}
