import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCart } from '../../context/CartContext';
import styles from './RecipeResultCard.module.css';

import type { ReactNode } from 'react';
import type { AiRecipeResult } from './hooks/useAiRecipe';

export default function RecipeResultCard({ result, children }: { result: AiRecipeResult | null; children?: ReactNode }) {
  const { addMultipleItems } = useCart();
  if (!result) return null;

  const handleAddShoppingListToCart = () => {
    if (result.raw?.shopping_list) {
      addMultipleItems(result.raw.shopping_list, result.raw?.title || 'AI 맞춤 레시피');
    }
  };

  return (
    <div className={styles.resultView}>
      {/* 헤더 타이틀 */}
      <div className={styles.resultTitleRow}>
        <span className={styles.sparkleIcon}>✨</span>
        <h2 className="font-display dtext-2xl" style={{ fontWeight: 600 }}>
          완성된 나만의 레시피
        </h2>
      </div>

      {/* 대표 요리 이미지 */}
      {result.thumbnail && (
        <div className={styles.recipeImageWrapper}>
          <img src={result.thumbnail} alt="생성된 요리 이미지" className={styles.recipeImage} />
        </div>
      )}

      {/* 크림색 배경 마크다운 본문 박스 */}
      <div className={styles.markdownCardBox}>
        <div className={styles.markdownContent}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.markdown}</ReactMarkdown>
        </div>

        {/* 🛒 부족한 재료 원클릭 장보기 섹션 */}
        {result.raw?.shopping_list && result.raw.shopping_list.length > 0 && (
          <div style={{
            marginTop: '20px',
            padding: '16px 20px',
            backgroundColor: '#faf5ee',
            borderRadius: '16px',
            border: '1px solid #ebdcd5'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '15px', color: '#40291f', display: 'flex', alignItems: 'center', gap: '6px' }}>
                🛒 부족한 재료 원클릭 장보기
              </h4>
              <button
                type="button"
                onClick={handleAddShoppingListToCart}
                style={{
                  backgroundColor: '#fff',
                  border: '1px solid #ebdcd5',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--brand-primary, #f26b3a)',
                  cursor: 'pointer',
                }}
              >
                + 장바구니에 모두 담기
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {result.raw.shopping_list.map((item, idx) => {
                const cleanName = item.replace(/[☑️•\-\d+개|g|ml|약간()]/g, '').trim() || item;
                const coupangUrl = `https://www.coupang.com/np/search?component=&q=${encodeURIComponent(cleanName)}`;
                const kurlyUrl = `https://www.kurly.com/search?sword=${encodeURIComponent(cleanName)}`;

                return (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#fff',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: '1px solid #eee'
                  }}>
                    <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>{item}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <a
                        href={coupangUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: '#e52528',
                          color: '#fff',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 600,
                          textDecoration: 'none'
                        }}
                      >
                        쿠팡
                      </a>
                      <a
                        href={kurlyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: '#5f0080',
                          color: '#fff',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 600,
                          textDecoration: 'none'
                        }}
                      >
                        컬리
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 하단 액션 영역이 존재할 경우만 구분선 및 children 출력 */}
        {children && (
          <>
            <div className={styles.cardDivider} />
            {children}
          </>
        )}
      </div>
    </div>
  );
}
