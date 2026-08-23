import React from "react";
import { Link } from "react-router";
import type { HomeReview } from "../../../types/home";

interface ReviewSliderSectionProps {
  reviews: HomeReview[];
  likedReviews: (number | string)[];
  onToggleLikeReview: (id: number | string) => void;
}

export default function ReviewSliderSection({
  reviews,
  likedReviews,
  onToggleLikeReview,
}: ReviewSliderSectionProps): React.ReactElement {
  return (
    <section className="user-review-section">
      <div className="user-review-container">
        {/* 상단 헤더 영역 */}
        <header className="section-header">
          <div className="header-text">
            <h2 className="main-title">오늘도 맛있게 만들었어요</h2>
            <p className="sub-desc">다른 사용자의 요리 경험과 작은 팁을 확인해보세요</p>
          </div>
          
          <Link to="/community" className="more-link">
            더보기
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14"></path>
              <path d="m12 5 7 7-7 7"></path>
            </svg>
          </Link>
        </header>

        {/* 리뷰 카드 무한 롤링 슬라이더 영역 */}
        <div className="review-slider-track">
          <div className="review-slider-list animate-slide-left">
            {/* 첫 번째 카드 그룹 */}
            {reviews.map((review) => {
              const isLiked = likedReviews.includes(review.id);
              const totalLikes = isLiked ? review.likes + 1 : review.likes;
              return (
                <article key={review.id} className="review-card">
                  <Link to="/community" className="review-img-link">
                    <img src={review.image} alt={review.dishName} className="card-img" loading="lazy" decoding="async" />
                  </Link>
                  <div className="card-content">
                    <div className="user-info">
                      <div 
                        className="avatar" 
                        style={{ backgroundImage: `url('${review.avatar}')` }}
                        role="img"
                        aria-label={`${review.username} 프로필 사진`}
                      ></div>
                      <span className="username">{review.username}</span>
                      <span className="time">{review.time}</span>
                    </div>
                    <p className="review-text">{review.text}</p>
                    
                    <Link to="/community" className="recipe-link">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
                      </svg>
                      {review.recipeName}
                    </Link>
                    
                    <div className="card-stats">
                      <button 
                        type="button"
                        className={`stat stat-btn ${isLiked ? "liked" : ""}`}
                        onClick={() => onToggleLikeReview(review.id)}
                        title="좋아요 클릭"
                        aria-label={`리뷰 좋아요 ${totalLikes}개`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg> 
                        {` ${totalLikes}`}
                      </button>
                      <span className="stat">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        </svg> 
                        {` ${review.comments}`}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* 무한 롤링 구현을 위한 두 번째 (복제된) 카드 그룹 */}
            {reviews.map((review) => {
              const isLiked = likedReviews.includes(review.id);
              const totalLikes = isLiked ? review.likes + 1 : review.likes;
              return (
                <article key={`clone-${review.id}`} className="review-card">
                  <Link to="/community" className="review-img-link">
                    <img src={review.image} alt={review.dishName} className="card-img" loading="lazy" decoding="async" />
                  </Link>
                  <div className="card-content">
                    <div className="user-info">
                      <div 
                        className="avatar" 
                        style={{ backgroundImage: `url('${review.avatar}')` }}
                        role="img"
                        aria-label={`${review.username} 프로필 사진`}
                      ></div>
                      <span className="username">{review.username}</span>
                      <span className="time">{review.time}</span>
                    </div>
                    <p className="review-text">{review.text}</p>
                    
                    <Link to="/community" className="recipe-link">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
                      </svg>
                      {review.recipeName}
                    </Link>
                    
                    <div className="card-stats">
                      <button 
                        type="button"
                        className={`stat stat-btn ${isLiked ? "liked" : ""}`}
                        onClick={() => onToggleLikeReview(review.id)}
                        title="좋아요 클릭"
                        aria-label={`리뷰 좋아요 ${totalLikes}개`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg> 
                        {` ${totalLikes}`}
                      </button>
                      <span className="stat">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        </svg> 
                        {` ${review.comments}`}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
