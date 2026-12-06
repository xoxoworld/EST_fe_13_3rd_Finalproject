import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { useNotification } from "./NotificationContext";

const CartContext = createContext(null);

const STORAGE_KEY = "recipe_shopping_cart";
const FRIDGE_TAGS_KEY = "recipe_fridge_tags";

// 스마트 카테고리 자동 분류기
export function classifyCategory(name = "") {
  const lower = name.toLowerCase();

  const vegKeywords = [
    "양파", "대파", "파", "마늘", "고추", "감자", "당근", "배추", "김치", "토마토",
    "버섯", "오이", "호박", "양배추", "파프리카", "브로콜리", "시금치", "아보카도",
    "레몬", "사과", "바나나", "깻잎", "무", "샐러리", "채소", "가지", "숙주", "콩나물", "상추",
  ];

  const meatKeywords = [
    "닭가슴살", "닭", "닭고기", "소고기", "돼지고기", "삼겹살", "목살", "계란", "달걀",
    "베이컨", "햄", "스팸", "소시지", "고기", "우삼겹", "차돌박이", "다짐육",
  ];

  const seafoodKeywords = [
    "연어", "새우", "바지락", "조개", "오징어", "굴", "명란", "멸치", "참치", "어묵",
    "미역", "해산물", "생선", "고등어", "낙지", "문어", "게살", "꽃게", "홍합",
  ];

  const seasoningKeywords = [
    "간장", "고추장", "된장", "소금", "설탕", "후추", "참기름", "들기름", "올리브유",
    "식용유", "식초", "맛술", "굴소스", "케첩", "마요네즈", "버터", "꿀", "고춧가루",
    "다진마늘", "양념", "소스", "카레", "짜장", "시즈닝", "파슬리", "바질",
  ];

  // 가장 길게 일치하는 키워드의 코너로 분류합니다.
  // (예: "고추장"은 "고추"(채소)보다 "고추장"(양념)이 더 길게 일치 → 양념/오일)
  const corners = [
    ["채소/과일", vegKeywords],
    ["정육/계란", meatKeywords],
    ["수산/해산물", seafoodKeywords],
    ["양념/오일", seasoningKeywords],
  ];
  let best = { corner: "가공/유제품/기타", length: 0 };
  for (const [corner, keywords] of corners) {
    for (const k of keywords) {
      if (k.length > best.length && lower.includes(k)) best = { corner, length: k.length };
    }
  }
  return best.corner;
}

// 텍스트에서 재료명과 수량 자동 분리 (예: "양파 1개" -> name: "양파", amount: "1개")
export function parseIngredientText(text = "") {
  let clean = text.replace(/^[☑️•\-\*\s]+/, "").trim();
  clean = clean.replace(/\(.*?\)/g, "").trim(); // 괄호 제거

  const parts = clean.split(/\s+/);
  if (parts.length > 1) {
    const lastPart = parts[parts.length - 1];
    // 마지막 단어가 수량 단위(개, g, ml, 모, 단, 큰술, 작은술 등)를 포함하는 경우
    if (/\d+|[개gmlkg모단봉병줌큰술스푼컵]/.test(lastPart)) {
      return {
        name: parts.slice(0, -1).join(" "),
        amount: lastPart,
      };
    }
  }

  return {
    name: clean,
    amount: "",
  };
}

export function CartProvider({ children }) {
  const { showNotification } = useNotification();

  const [cartItems, setCartItems] = useState(() => {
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
    ({ name, amount = "", category, fromRecipe = "" }) => {
      const parsed = parseIngredientText(name);
      const finalName = parsed.name || name.trim();
      const finalAmount = amount || parsed.amount || "";
      const finalCategory = category || classifyCategory(finalName);

      if (!finalName) return;

      setCartItems((prev) => {
        // 이미 동일한 이름의 미완료 아이템이 있는 경우 합치기/수량 업데이트
        const existingIdx = prev.findIndex(
          (item) => !item.checked && item.name.toLowerCase() === finalName.toLowerCase(),
        );

        if (existingIdx !== -1) {
          const updated = [...prev];
          const existing = updated[existingIdx];
          updated[existingIdx] = {
            ...existing,
            amount: finalAmount ? `${existing.amount ? existing.amount + ", " : ""}${finalAmount}` : existing.amount,
            fromRecipe: fromRecipe || existing.fromRecipe,
          };
          return updated;
        }

        const newItem = {
          id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: finalName,
          amount: finalAmount,
          category: finalCategory,
          checked: false,
          fromRecipe: fromRecipe || "",
          createdAt: new Date().toISOString(),
        };

        return [newItem, ...prev];
      });

      showNotification(`'${finalName}' 식재료를 장바구니에 담았습니다! 🛒`, "success");
    },
    [showNotification],
  );

  // 2. 복수 아이템 일괄 추가 (레시피 재료, AI 쇼핑리스트, 주간 식단)
  const addMultipleItems = useCallback(
    (items = [], fromRecipeName = "") => {
      if (!Array.isArray(items) || items.length === 0) return;

      let addedCount = 0;

      setCartItems((prev) => {
        const updatedList = [...prev];

        items.forEach((item) => {
          const rawText = typeof item === "string" ? item : item.name || "";
          const parsed = parseIngredientText(rawText);
          const finalName = parsed.name || rawText.trim();
          const finalAmount = (typeof item === "object" ? item.amount || item.quantity : "") || parsed.amount || "";
          const finalCategory = classifyCategory(finalName);

          if (!finalName) return;

          const existingIdx = updatedList.findIndex(
            (it) => !it.checked && it.name.toLowerCase() === finalName.toLowerCase(),
          );

          if (existingIdx !== -1) {
            const existing = updatedList[existingIdx];
            updatedList[existingIdx] = {
              ...existing,
              amount: finalAmount ? `${existing.amount ? existing.amount + ", " : ""}${finalAmount}` : existing.amount,
              fromRecipe: fromRecipeName || existing.fromRecipe,
            };
          } else {
            updatedList.unshift({
              id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: finalName,
              amount: finalAmount,
              category: finalCategory,
              checked: false,
              fromRecipe: fromRecipeName || "",
              createdAt: new Date().toISOString(),
            });
            addedCount++;
          }
        });

        return updatedList;
      });

      showNotification(`장바구니에 ${items.length}개의 재료가 담겼습니다! 🛒`, "success");
    },
    [showNotification],
  );

  // 3. 구매 완료 체크박스 토글
  const toggleItemChecked = useCallback((id) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
    );
  }, []);

  // 4. 아이템 삭제
  const removeItem = useCallback(
    (id) => {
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
      const existingTags = savedFridge ? JSON.parse(savedFridge) : ["계란", "양파", "대파", "김치", "두부", "닭가슴살"];

      const newTags = [...existingTags];
      let addedToFridgeCount = 0;

      checkedItems.forEach((item) => {
        const cleanName = item.name.trim();
        if (cleanName && !newTags.includes(cleanName)) {
          newTags.push(cleanName);
          addedToFridgeCount++;
        }
      });

      localStorage.setItem(FRIDGE_TAGS_KEY, JSON.stringify(newTags));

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

  const value = useMemo(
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

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart는 CartProvider 내부에서 사용해야 합니다.");
  }
  return context;
}
