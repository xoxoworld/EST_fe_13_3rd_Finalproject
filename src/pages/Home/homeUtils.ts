import type { HomeRecipe } from "../../types/home";

/**
 * 홈 "오늘 뭐 먹지?"에 보여줄 레시피를 고른다.
 * - DB 레시피가 있으면 DB 레시피만 쓴다. 카테고리에 없으면 빈 목록("준비 중" 안내).
 * - DB 레시피가 없을 때(조회 실패 등)만 예시 카드를 보여준다. 예시 카드는 실제 상세 페이지가 없다.
 */
export function pickHomeRecipes(
  dbRecipes: HomeRecipe[],
  samples: HomeRecipe[],
  category: string,
): { recipes: HomeRecipe[]; isSample: boolean } {
  const isSample = dbRecipes.length === 0;
  const source = isSample ? samples : dbRecipes;
  const recipes = category === "전체" ? source : source.filter((r) => r.category === category);
  return { recipes, isSample };
}
