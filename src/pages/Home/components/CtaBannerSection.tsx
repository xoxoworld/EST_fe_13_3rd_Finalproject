import React from "react";
import { Link } from "react-router";

export default function CtaBannerSection(): React.ReactElement {
  return (
    <section className="cta-banner-section">
      <div className="cta-banner-container">
        {/* 배너 영역 */}
        <div className="cta-banner">
          {/* 텍스트 콘텐츠 */}
          <div className="cta-content">
            <h2 className="cta-title">나만의 레시피를<br className="mobile-br" /> 공유해보세요.</h2>
            <p className="cta-desc">사진이 없어도 괜찮아요. AI가 레시피 요약과<br className="mobile-br" /> 완성 이미지를 도와드려요.</p>
            
            <Link to="/register" className="btn-register">
              + 레시피 등록하기
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
