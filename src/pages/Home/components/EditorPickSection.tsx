import React from "react";
import { Link } from "react-router";

export default function EditorPickSection(): React.ReactElement {
  return (
    <section className="editor-pick-section">
      <div className="editor-pick-container">
        {/* 헤더 영역 */}
        <header className="section-header">
          <h2 className="main-title">에디터 추천</h2>
          <p className="sub-title">계절과 기분에 어울리는 레시피를 골라봤어요.</p>
        </header>

        {/* 그리드 레이아웃 영역 */}
        <div className="editor-grid">
          {/* 왼쪽 큰 카드 (2x2 크기) */}
          <Link to="/recipes" className="editor-card card-large">
            <img 
              src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=800&auto=format&fit=crop" 
              alt="비 오는 날 생각나는 따뜻한 국물 요리" 
              className="card-bg" 
              loading="lazy" 
              decoding="async" 
            />
            <div className="card-overlay">
              <span className="badge">에디터 추천</span>
              <h3 className="title">비 오는 날 생각나는 따뜻한 국물 요리</h3>
              <p className="desc">뜨끈한 국물 한 그릇으로 마음까지 데우는 레시피 모음</p>
            </div>
          </Link>

          {/* 우측 상단 카드 1 */}
          <Link to="/recipes" className="editor-card">
            <img 
              src="https://images.unsplash.com/photo-1553163147-622ab57be1c7?q=80&w=600&auto=format&fit=crop" 
              alt="10분 만에 완성하는 자취 요리" 
              className="card-bg" 
              loading="lazy" 
              decoding="async" 
            />
            <div className="card-overlay">
              <span className="badge">자취</span>
              <h3 className="title">10분 만에 완성하는 자취 요리</h3>
            </div>
          </Link>

          {/* 우측 상단 카드 2 */}
          <Link to="/recipes" className="editor-card">
            <img 
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop" 
              alt="냉장고 속 채소를 활용한 한 끼" 
              className="card-bg" 
              loading="lazy" 
              decoding="async" 
            />
            <div className="card-overlay">
              <span className="badge">냉파</span>
              <h3 className="title">냉장고 속 채소를 활용한 한 끼</h3>
            </div>
          </Link>

          {/* 우측 하단 카드 1 */}
          <Link to="/recipes" className="editor-card">
            <img 
              src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop" 
              alt="이번주 가장 사랑받는 레시피" 
              className="card-bg" 
              loading="lazy" 
              decoding="async" 
            />
            <div className="card-overlay">
              <span className="badge">위클리</span>
              <h3 className="title">이번주 가장 사랑받는 레시피</h3>
            </div>
          </Link>

          {/* 우측 하단 카드 2 */}
          <Link to="/recipes" className="editor-card">
            <img 
              src="https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=600&auto=format&fit=crop" 
              alt="주말에 천천히 만들고 싶은 디저트" 
              className="card-bg" 
              loading="lazy" 
              decoding="async" 
            />
            <div className="card-overlay">
              <span className="badge">디저트</span>
              <h3 className="title">주말에 천천히 만들고 싶은 디저트</h3>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
