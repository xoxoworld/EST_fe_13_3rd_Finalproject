import React, { useState, type FormEvent } from "react";
import { Link } from "react-router";
import Layout from "../../components/Layout";
import SEO from "../../components/SEO";
import ConfirmModal from "../../components/ConfirmModal";
import { useCart } from "../../context/CartContext";
import { useNotification } from "../../context/NotificationContext";
import {
  Trash2,
  Share2,
  Sparkles,
  Plus,
  RotateCcw,
} from "lucide-react";
import styles from "./Cart.module.css";

const CATEGORY_ORDER = [
  { id: "채소/과일", icon: "🥬", label: "채소 / 과일" },
  { id: "정육/계란", icon: "🥩", label: "정육 / 계란" },
  { id: "수산/해산물", icon: "🐟", label: "수산 / 해산물" },
  { id: "양념/오일", icon: "🧂", label: "양념 / 오일 / 소스" },
  { id: "가공/유제품/기타", icon: "🥛", label: "가공 / 유제품 / 기타" },
];

export default function Cart() {
  const {
    cartItems,
    totalCount,
    completedCount,
    addItem,
    toggleItemChecked,
    removeItem,
    clearCompleted,
    clearAll,
    moveToFridge,
  } = useCart();

  const { showNotification } = useNotification();

  const [inputName, setInputName] = useState("");
  const [inputAmount, setInputAmount] = useState("");
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);

  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // 수동 재료 추가 핸들러
  const handleAddItemSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputName.trim()) return;

    addItem({
      name: inputName.trim(),
      amount: inputAmount.trim(),
    });

    setInputName("");
    setInputAmount("");
  };

  // 장보기 목록 클립보드 복사 공유
  const handleShareCart = async () => {
    if (cartItems.length === 0) {
      showNotification("공유할 장보기 목록이 비어 있습니다.", "warning");
      return;
    }

    const uncompleted = cartItems.filter((i) => !i.checked);
    const completed = cartItems.filter((i) => i.checked);

    let shareText = `🛒 [깃깔나는 레시피] 오늘의 장보기 목록 (총 ${totalCount}개)\n`;
    shareText += `──────────────\n`;

    if (uncompleted.length > 0) {
      shareText += `📌 살 것 (${uncompleted.length}개):\n`;
      uncompleted.forEach((item) => {
        shareText += `• [ ] ${item.name}${item.amount ? ` (${item.amount})` : ""}\n`;
      });
    }

    if (completed.length > 0) {
      shareText += `\n✅ 구매 완료 (${completed.length}개):\n`;
      completed.forEach((item) => {
        shareText += `• [v] ${item.name}${item.amount ? ` (${item.amount})` : ""}\n`;
      });
    }

    shareText += `──────────────\n👉 깃깔나는 레시피: ${window.location.origin}/cart`;

    try {
      await navigator.clipboard.writeText(shareText);
      showNotification("장보기 목록이 클립보드에 복사되었습니다! 카카오톡에 붙여넣어 공유해보세요 📋", "success");
    } catch (err) {
      console.warn("Clipboard copy error:", err);
      showNotification("클립보드에 복사하지 못했습니다. 브라우저의 클립보드 권한을 확인해 주세요.", "error");
    }
  };

  // 카테고리별 그룹화
  const groupedItems = CATEGORY_ORDER.map((cat) => {
    const items = cartItems.filter((item) => item.category === cat.id);
    return { ...cat, items };
  }).filter((group) => group.items.length > 0);

  return (
    <Layout activeMenu="장보기" fullWidth={false}>
      <SEO
        title="스마트 장보기 목록 | 깃깔나는 레시피"
        description="레시피에 필요한 식재료를 한눈에 모아보고 마트에서 체크하며 장을 보세요. 구매 완료 시 AI 냉장고로 자동 입고됩니다!"
        url="/cart"
      />

      <div className={styles.cartPageContainer}>
        {/* 상단 페이지 타이틀 헤더 */}
        <header className={styles.pageHeader}>
          <div className={styles.titleArea}>
            <h1 className={styles.title}>🛒 스마트 장보기</h1>
            {totalCount > 0 && (
              <span className={styles.countBadge}>{totalCount}개</span>
            )}
          </div>
          <p className={styles.subDesc}>
            레시피와 식단에서 담은 재료를 마트에서 체크하고, 한 번에 냉장고로 쏙 넣어보세요!
          </p>
        </header>

        {/* 장바구니에 아이템이 있을 때 진행률 요약 카드 */}
        {totalCount > 0 && (
          <section className={styles.progressSummaryCard}>
            <div className={styles.progressInfoRow}>
              <span className={styles.progressLabel}>
                {completedCount === totalCount
                  ? "🎉 모든 재료를 다 담았어요!"
                  : `🛒 장보기 진행률 (${completedCount} / ${totalCount}개 완료)`}
              </span>
              <span className={styles.progressStats}>{progressPercent}%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressBar}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </section>
        )}

        {/* 직접 재료 추가 폼 */}
        <form onSubmit={handleAddItemSubmit} className={styles.addItemForm}>
          <input
            type="text"
            className={styles.nameInput}
            placeholder="필요한 식재료 추가 (예: 양파, 두부, 대파)"
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
          />
          <input
            type="text"
            className={styles.amountInput}
            placeholder="수량 (예: 2개, 1모)"
            value={inputAmount}
            onChange={(e) => setInputAmount(e.target.value)}
          />
          <button type="submit" className={styles.addButton}>
            <Plus size={16} style={{ verticalAlign: "middle", marginRight: "4px" }} /> 추가
          </button>
        </form>

        {/* 장바구니 목록 또는 빈 화면 */}
        {totalCount === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🛒</div>
            <h2 className={styles.emptyTitle}>장보기 목록이 비어있어요</h2>
            <p className={styles.emptyDesc}>
              맛있는 레시피나 AI 추천 메뉴에서 필요한 재료를 담아보세요.
            </p>
            <div className={styles.emptyActions}>
              <Link to="/recipes" className={styles.emptyBtn}>
                레시피 둘러보기
              </Link>
              <Link to="/ai" className={styles.emptyBtn} style={{ backgroundColor: "var(--brand-brown, #40291f)" }}>
                AI 레시피 생성하기
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.categorySectionsList}>
            {groupedItems.map((group) => (
              <section key={group.id} className={styles.categorySection}>
                <div className={styles.categoryHeader}>
                  <h3 className={styles.categoryTitle}>
                    <span>{group.icon}</span>
                    <span>{group.label}</span>
                  </h3>
                  <span className={styles.categoryCount}>
                    {group.items.length}개
                  </span>
                </div>

                <div className={styles.itemsList}>
                  {group.items.map((item) => {
                    const coupangUrl = `https://www.coupang.com/np/search?component=&q=${encodeURIComponent(item.name)}`;
                    const kurlyUrl = `https://www.kurly.com/search?sword=${encodeURIComponent(item.name)}`;

                    return (
                      <div
                        key={item.id}
                        className={`${styles.itemCard} ${item.checked ? styles.checked : ""}`}
                      >
                        <div className={styles.itemLeft}>
                          <input
                            type="checkbox"
                            className={styles.checkbox}
                            checked={item.checked}
                            onChange={() => toggleItemChecked(item.id)}
                            aria-label={`${item.name} 구매 완료`}
                          />
                          <div className={styles.itemInfo}>
                            <span className={styles.itemName}>{item.name}</span>
                            {item.amount && (
                              <span className={styles.itemAmount}>
                                {item.amount}
                              </span>
                            )}
                            {item.fromRecipe && (
                              <span className={styles.fromRecipeBadge}>
                                {item.fromRecipe}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className={styles.itemRight}>
                          <div className={styles.shopBtnGroup}>
                            <a
                              href={coupangUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${styles.shopLink} ${styles.coupangLink}`}
                              title={`${item.name} 쿠팡 검색`}
                            >
                              쿠팡
                            </a>
                            <a
                              href={kurlyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${styles.shopLink} ${styles.kurlyLink}`}
                              title={`${item.name} 마켓컬리 검색`}
                            >
                              컬리
                            </a>
                          </div>

                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => removeItem(item.id)}
                            title="항목 삭제"
                            aria-label={`${item.name} 삭제`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* 하단 액션 버튼 바 */}
        {totalCount > 0 && (
          <footer className={styles.bottomActionBar}>
            <div className={styles.leftActionGroup}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handleShareCart}
                title="카카오톡 및 클립보드로 장보기 목록 공유"
              >
                <Share2 size={16} /> 목록 공유하기
              </button>

              {completedCount > 0 && (
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={clearCompleted}
                  title="완료된 항목만 삭제"
                >
                  <RotateCcw size={16} /> 완료 항목 정리
                </button>
              )}

              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setIsClearAllOpen(true)}
                title="장바구니 전체 삭제"
                style={{ color: "#e53935" }}
              >
                <Trash2 size={16} /> 전체 비우기
              </button>
            </div>

            <button
              type="button"
              className={styles.mainCtaBtn}
              onClick={moveToFridge}
              title="구매 완료된 재료를 홈 화면 AI 냉장고로 자동 입고"
            >
              <Sparkles size={18} />
              <span>장보기 완료 & AI 냉장고에 넣기 ({completedCount}개)</span>
            </button>
          </footer>
        )}
      </div>

      <ConfirmModal
        open={isClearAllOpen}
        title="장보기 목록 전체 비우기"
        message={`담긴 재료 ${totalCount}개를 모두 삭제할까요? 삭제한 목록은 되돌릴 수 없습니다.`}
        confirmText="전체 비우기"
        danger
        onConfirm={() => {
          clearAll();
          setIsClearAllOpen(false);
        }}
        onCancel={() => setIsClearAllOpen(false)}
      />
    </Layout>
  );
}
