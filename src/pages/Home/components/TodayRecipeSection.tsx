import React from "react";
import { Link } from "react-router";
import type { HomeRecipe } from "../../../types/home";

interface TodayRecipeSectionProps {
  categories: readonly string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  recipes: HomeRecipe[];
  wishedIds: (number | string)[];
  onToggleWish: (id: number | string) => void;
  loading?: boolean;
  /** 예시 카드면 상세 페이지가 없으므로 레시피 목록으로 연결 */
  isSample?: boolean;
}

export default function TodayRecipeSection({
  categories,
  selectedCategory,
  onSelectCategory,
  recipes,
  wishedIds,
  onToggleWish,
  loading = false,
  isSample = false,
}: TodayRecipeSectionProps): React.ReactElement {
  return (
    <section className="recipe-section">
      <div className="recipe-container">
        {/* 우측 상단 플로팅 버튼 */}
        <Link to="/ai" className="fab-btn" title="AI 레시피 생성" aria-label="AI 레시피 생성">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            <path d="m10 9 5 3-5 3z" />
          </svg>
        </Link>

        {/* 섹션 헤더 */}
        <header className="section-header">
          <div className="header-titles">
            <h2 className="main-title">오늘 뭐 먹지?</h2>
            <p className="sub-title">지금 가장 인기 있는 레시피를 만나보세요.</p>
          </div>
          <Link to="/recipes" className="view-all-link">
            전체보기
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </Link>
        </header>

        {/* 카테고리 필터 */}
        <nav className="category-filters" aria-label="요리 카테고리 필터">
          {categories.map((category) => (
            <button
              key={category}
              className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          ))}
        </nav>

        {/* 레시피 리스트 그리드 */}
        <div className="recipe-grid">
          {loading ? (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 0", color: "var(--brand-gray)" }}>
              <span>레시피를 불러오는 중입니다...</span>
            </div>
          ) : recipes.length > 0 ? (
            recipes.map((recipe) => {
              const isWished = wishedIds.includes(recipe.id);
              const detailPath = isSample ? "/recipes" : `/recipes/${recipe.id}`;
              return (
                <article key={recipe.id} className="recipe-card">
                  <div className="card-image-wrap">
                    <span className="category-badge">{recipe.category}</span>
                    <button 
                      className={`wish-btn ${isWished ? "active" : ""}`}
                      onClick={() => onToggleWish(recipe.id)}
                      aria-label={isWished ? "관심 레시피 취소" : "관심 레시피 등록"}
                    >
                      <svg 
                        width="18" 
                        height="18" 
                        viewBox="0 0 24 24" 
                        fill={isWished ? "#FF5E36" : "none"} 
                        stroke={isWished ? "#FF5E36" : "currentColor"} 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                      </svg>
                    </button>
                    <Link to={detailPath} className="card-image-link">
                      <img src={recipe.image} alt={recipe.title} className="card-image" loading="lazy" decoding="async" />
                    </Link>
                  </div>
                  <div className="card-info">
                    <h3 className="card-title">
                      <Link to={detailPath} className="card-title-link">
                        {recipe.title}
                      </Link>
                    </h3>
                    <div className="author-info">
                      <div 
                        className="author-avatar" 
                        style={{ backgroundImage: `url('${recipe.avatar}')` }}
                        role="img"
                        aria-label={`${recipe.author} 아바타`}
                      ></div>
                      <span className="author-name">{recipe.author}</span>
                    </div>
                    <div className="meta-info">
                      <span className="time">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg> 
                        {` ${recipe.time}`}
                      </span>
                      <span className="difficulty">{recipe.difficulty}</span>
                    </div>
                    <div className="stats-info">
                      <span className="stat-item rating">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#FF5E36" stroke="#FF5E36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg> 
                        {` ${recipe.rating}`}
                      </span>
                      <span className="stat-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg> 
                        {` ${recipe.likes}`}
                      </span>
                      <span className="stat-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        </svg> 
                        {` ${recipe.comments}`}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "80px 0", color: "#888" }}>
              <span style={{ fontSize: "24px", display: "block", marginBottom: "8px" }}>✨</span>
              해당 카테고리의 레시피가 준비 중입니다.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
