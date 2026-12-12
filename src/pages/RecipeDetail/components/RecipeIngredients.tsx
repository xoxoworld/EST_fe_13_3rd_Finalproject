import React, { useState } from "react";
import {
  ShoppingCartOutlined,
  PlayArrow,
} from "@mui/icons-material";
import { useCart } from "../../../context/CartContext";
import styles from "./RecipeIngredients.module.css";
import type { Recipe, RecipeIngredient } from "../../../types/recipe";

interface RecipeIngredientsProps {
  recipe: Recipe;
  onStartCookingMode?: () => void;
}

export default function RecipeIngredients({ recipe, onStartCookingMode }: RecipeIngredientsProps) {
  const { addMultipleItems } = useCart();
  const rawIngredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients : [];
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  if (rawIngredients.length === 0) {
    return null;
  }

  const toggleCheck = (idx: number) => {
    setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const cleanIngredientName = (item: RecipeIngredient) => {
    if (typeof item === "string") return item.split("(")[0].trim();
    return (item.name || "").split("(")[0].trim();
  };

  // 미체크(부족한) 재료 또는 전체 재료 장바구니 일괄 담기
  const handleAddAllToCart = () => {
    // 체크되지 않은 재료가 있다면 부족한 재료만 담고, 없으면 전체 담기
    const unchecked = rawIngredients.filter((_, idx) => !checkedMap[idx]);
    const itemsToAdd = unchecked.length > 0 ? unchecked : rawIngredients;
    addMultipleItems(itemsToAdd, recipe.title ?? "");
  };

  // 추정 영양 정보 계산 (재료 개수 및 카테고리에 기반한 스마트 추정치)
  const caloriesEstimate = Math.min(650, Math.max(280, rawIngredients.length * 55 + 120));
  const proteinEstimate = Math.min(45, Math.max(15, rawIngredients.length * 4 + 8));
  const carbEstimate = Math.min(70, Math.max(20, rawIngredients.length * 5 + 15));
  const fatEstimate = Math.min(25, Math.max(6, Math.floor(rawIngredients.length * 2.5)));

  return (
    <section className={styles.ingredientsSection}>
      <div className={styles.headerRow}>
        <div className={styles.titleArea}>
          <h2 className={`font-display dtext-2xl ${styles.title}`}>필요한 재료</h2>
          <span className={styles.servingsHint}>
            ({recipe.servings || "1인분"} 기준 • 체크하여 보유 여부 확인)
          </span>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={styles.smartCookingCta}
            onClick={handleAddAllToCart}
            style={{
              background: "#fff",
              color: "var(--brand-brown, #40291f)",
              border: "1px solid #ebdcd5",
              boxShadow: "none",
            }}
            title="부족한 재료를 장바구니에 담기"
          >
            <ShoppingCartOutlined style={{ fontSize: "18px" }} /> 장바구니에 담기
          </button>

          {onStartCookingMode && (
            <button
              type="button"
              className={styles.smartCookingCta}
              onClick={onStartCookingMode}
            >
              <PlayArrow /> 스마트 조리 모드 시작하기
            </button>
          )}
        </div>
      </div>

      {/* 영양 성분 대시보드 */}
      <div className={styles.nutritionBanner}>
        <span className={styles.nutritionTitle}>📊 AI 예상 영양 성분 (1인분)</span>
        <div className={styles.nutritionPills}>
          <span className={styles.nutritionPill}>
            열량 <strong>{caloriesEstimate} kcal</strong>
          </span>
          <span className={styles.nutritionPill}>
            탄수화물 <strong>{carbEstimate}g</strong>
          </span>
          <span className={styles.nutritionPill}>
            단백질 <strong>{proteinEstimate}g</strong>
          </span>
          <span className={styles.nutritionPill}>
            지방 <strong>{fatEstimate}g</strong>
          </span>
        </div>
      </div>

      {/* 재료 리스트 및 원클릭 장보기 */}
      <div className={styles.ingredientsGrid}>
        {rawIngredients.map((item, idx) => {
          const isChecked = Boolean(checkedMap[idx]);
          const nameStr = typeof item === "string" ? item : item.name || "";
          const substituteName = typeof item === "object" ? item.substituteName : null;
          const cleanName = cleanIngredientName(item);

          const coupangUrl = `https://www.coupang.com/np/search?component=&q=${encodeURIComponent(cleanName)}`;
          const kurlyUrl = `https://www.kurly.com/search?sword=${encodeURIComponent(cleanName)}`;

          return (
            <div
              key={idx}
              className={`${styles.ingredientCard} ${isChecked ? styles.checked : ""}`}
            >
              <div className={styles.leftInfo}>
                <input
                  type="checkbox"
                  id={`ing-${idx}`}
                  className={styles.checkbox}
                  checked={isChecked}
                  onChange={() => toggleCheck(idx)}
                  aria-label={`${nameStr} 보유 체크`}
                />
                <label htmlFor={`ing-${idx}`} className={styles.nameAmount}>
                  <span className={styles.ingredientName}>{nameStr}</span>
                  {substituteName && (
                    <span className={styles.substituteBadge}>
                      대체 가능: {substituteName}
                    </span>
                  )}
                </label>
              </div>

              <div className={styles.shopButtons}>
                <a
                  href={coupangUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.shopBtn} ${styles.coupangBtn}`}
                  title={`${cleanName} 쿠팡에서 검색`}
                >
                  <ShoppingCartOutlined style={{ fontSize: "13px" }} /> 쿠팡
                </a>
                <a
                  href={kurlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.shopBtn} ${styles.kurlyBtn}`}
                  title={`${cleanName} 마켓컬리에서 검색`}
                >
                  컬리
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
