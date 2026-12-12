import React from "react";
import styles from "./CookingBadgesSection.module.css";

import type { Recipe } from '../../../types/recipe';

interface CookingBadgesSectionProps {
  recipes?: Pick<Recipe, 'diets' | 'tags'>[];
  totalLikes?: number;
}

export default function CookingBadgesSection({ recipes = [], totalLikes = 0 }: CookingBadgesSectionProps) {
  const recipeCount = recipes.length;

  const badges = [
    {
      id: "ai_chef",
      icon: "🧙‍♂️",
      name: "AI 셰프",
      desc: "AI를 활용해 맞춤형 레시피를 첫 등록",
      unlocked: recipeCount >= 1,
      current: Math.min(1, recipeCount),
      total: 1,
    },
    {
      id: "fridge_master",
      icon: "❄️",
      name: "냉파 달인",
      desc: "보유 재료를 활용한 요리 2회 등록",
      unlocked: recipeCount >= 2,
      current: Math.min(2, recipeCount),
      total: 2,
    },
    {
      id: "popular_cook",
      icon: "⭐",
      name: "인기 요리사",
      desc: "내 레시피로 좋아요 5개 이상 획득",
      unlocked: totalLikes >= 5,
      current: Math.min(5, totalLikes),
      total: 5,
    },
    {
      id: "master_chef",
      icon: "🏆",
      name: "마스터 셰프",
      desc: "나만의 맛있는 레시피 5개 등록",
      unlocked: recipeCount >= 5,
      current: Math.min(5, recipeCount),
      total: 5,
    },
    {
      id: "healthy_lover",
      icon: "🥑",
      name: "건강식 러버",
      desc: "다이어트/건강 식단 레시피 공유",
      unlocked: recipes.some(
        (r) =>
          r.diets?.includes("다이어트") ||
          r.tags?.some((t) => t.includes("건강") || t.includes("다이어트")),
      ),
      current: recipes.some(
        (r) =>
          r.diets?.includes("다이어트") ||
          r.tags?.some((t) => t.includes("건강") || t.includes("다이어트")),
      )
        ? 1
        : 0,
      total: 1,
    },
    {
      id: "community_voice",
      icon: "💬",
      name: "소통의 미식가",
      desc: "커뮤니티 및 레시피 활동에 적극 참여",
      unlocked: true,
      current: 1,
      total: 1,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className={styles.badgesContainer}>
      <div className={styles.sectionHeader}>
        <div className={styles.headerTitleArea}>
          <h3 className={styles.title}>🏅 요리 활동 뱃지</h3>
          <span className={styles.summaryBadge}>
            {unlockedCount} / {badges.length}개 획득
          </span>
        </div>
      </div>

      <div className={styles.badgesGrid}>
        {badges.map((badge) => {
          const progressPercent = Math.min(100, (badge.current / badge.total) * 100);

          return (
            <div
              key={badge.id}
              className={`${styles.badgeCard} ${
                badge.unlocked ? styles.unlocked : styles.locked
              }`}
              title={`${badge.name}: ${badge.desc}`}
            >
              <div className={styles.iconWrapper}>
                <span>{badge.icon}</span>
                {badge.unlocked && <span className={styles.statusCheck}>✓</span>}
              </div>

              <div className={styles.badgeName}>{badge.name}</div>
              <div className={styles.badgeDesc}>{badge.desc}</div>

              <div className={styles.progressTrack}>
                <div
                  className={styles.progressBar}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <span className={styles.progressText}>
                {badge.unlocked
                  ? "달성 완료 ✨"
                  : `${badge.current} / ${badge.total}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
