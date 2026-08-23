import React from "react";
import { Link } from "react-router";
import { useCart } from "../../../context/CartContext";
import type { MealPlanItem } from "../../../types/home";

interface WeeklyMealPlanSectionProps {
  mealPlan: MealPlanItem[];
  isGeneratingPlan: boolean;
  replacingId: string | null;
  onReplaceMeal: (id: string) => void;
  onGeneratePlan: () => void;
}

export default function WeeklyMealPlanSection({
  mealPlan,
  isGeneratingPlan,
  replacingId,
  onReplaceMeal,
  onGeneratePlan,
}: WeeklyMealPlanSectionProps): React.ReactElement {
  const { addMultipleItems } = useCart();

  const handleAddWeeklyMealsToCart = () => {
    const itemsToAdd = mealPlan.map((m) => `${m.title} 주재료 (1팩)`);
    addMultipleItems(itemsToAdd, "이번 주 7일 식단");
  };

  return (
    <section className="meal-plan-section">
      <div className="meal-plan-container">
        {/* 상단 헤더 영역 */}
        <header className="plan-header">
          <div className="header-text">
            <h2 className="main-title">이번 주 식단 미리보기</h2>
            <p className="sub-desc">식단에 담긴 재료는 장보기 목록으로 바로 연결돼요.</p>
          </div>
          
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="ai-plan-btn"
              onClick={handleAddWeeklyMealsToCart}
              style={{
                backgroundColor: "#fff",
                color: "var(--brand-brown, #40291f)",
                borderColor: "#ebdcd5",
              }}
              title="7일 식단 재료를 장보기에 일괄 담기"
            >
              🛒 식단 재료 장보기에 담기
            </button>

            <button 
              type="button"
              className="ai-plan-btn" 
              onClick={onGeneratePlan} 
              disabled={isGeneratingPlan}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                <path d="m10 9 5 3-5 3z"/>
              </svg>
              {isGeneratingPlan ? "식단 구성 중..." : "AI로 일주일 식단 만들기"}
            </button>
          </div>
        </header>

        {/* 식단 카드 그리드 영역 */}
        <div className="plan-grid">
          {mealPlan.map((plan) => (
            <article 
              key={plan.id} 
              className={`plan-card ${isGeneratingPlan ? "loading" : ""} ${replacingId === plan.id ? "flash" : ""}`}
            >
              {isGeneratingPlan ? (
                <div className="plan-skeleton">
                  <div className="skeleton-img pulse">
                    <span className="spinner-icon">🔄</span>
                  </div>
                  <div className="card-body">
                    <div className="skeleton-line sm pulse"></div>
                    <div className="skeleton-line md pulse"></div>
                    <div className="skeleton-line lg pulse"></div>
                  </div>
                </div>
              ) : (
                <>
                  <Link to="/recipes" className="card-img-link">
                    <img src={plan.image} alt={plan.title} className="card-img" loading="lazy" decoding="async" />
                  </Link>
                  
                  <div className="card-body">
                    <div className="card-meta">
                      <span className="day">{plan.day}</span>
                      <span className="meal-type">{plan.type}</span>
                    </div>
                    <h3 className="recipe-title" title={plan.title}>
                      <Link to="/recipes" className="recipe-title-link">
                        {plan.title}
                      </Link>
                    </h3>
                    <button 
                      type="button"
                      className="replace-btn"
                      onClick={() => onReplaceMeal(plan.id)}
                      disabled={isGeneratingPlan}
                      title="다른 식단으로 교체하기"
                      aria-label={`${plan.day}요일 ${plan.title} 다른 식단으로 교체`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.59-9.21l5.6 5.6M2.5 22v-6h6M2.66 8.43a10 10 0 1 1 .59 9.21l-5.6-5.6"/>
                      </svg>
                      교체
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
