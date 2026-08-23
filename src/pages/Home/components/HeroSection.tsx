import React from "react";
import { Link } from "react-router";

export default function HeroSection(): React.ReactElement {
  return (
    <section className="hero-section">
      <div className="hero-container">
        {/* 왼쪽 텍스트 콘텐츠 */}
        <div className="hero-content">
          {/* 뱃지 태그 */}
          <div className="hero-badge">
            <span className="badge-icon">✨</span>
            <span>한 끼의 생각이 레시피와 이미지로</span>
          </div>

          {/* 메인 타이틀 */}
          <h1 className="hero-title">
            오늘의 생각을<br />
            맛있는 레시피로
          </h1>

          {/* 서브 설명글 */}
          <p className="hero-description">
            남은 재료나 떠오른 메뉴를 입력하면 AI가 나만의 레시피<br className="mobile-br" />와 완성 이미지<br className="desktop-br" />
            를 만들어드려요
          </p>

          {/* 버튼 영역 */}
          <div className="hero-buttons">
            <Link to="/ai" className="btn btn-primary">
              <span className="btn-icon">✨</span>
              AI로 레시피 만들기
            </Link>
            <Link to="/recipes" className="btn btn-secondary">
              인기 레시피 둘러보기
            </Link>
          </div>
        </div>

        {/* 오른쪽 이미지 영역 */}
        <div className="hero-image-wrapper">
          <img 
            src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop" 
            alt="음식 레시피 대표 이미지" 
            className="hero-image"
            fetchPriority="high"
            decoding="async"
          />
          {/* 태블릿/모바일용 보라색 플로팅 버튼 */}
          <Link to="/ai" className="fab-btn-purple" aria-label="AI 레시피 액션">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              <path d="m10 9 5 3-5 3z"/>
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
