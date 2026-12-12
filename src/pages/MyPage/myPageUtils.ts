import type { Recipe, RecipeId } from "../../types/recipe";

// recipes 행 + 이전 스키마 호환 컬럼
export type RecipeRowLoose = Recipe & { views?: number | null; likes?: number | null; image_url?: string | null };

// 마이페이지 카드용 레시피 (isPublic은 화면에서 토글되는 최신 공개 상태)
export type MyRecipeItem = Partial<RecipeRowLoose> & {
  id: RecipeId;
  views: number;
  likes: number;
  image: string;
  isPublic: boolean;
};

// 수정 모드로 레시피 등록 화면에 넘길 프리셋 (recipes 테이블 컬럼명)
export function toEditPreset(recipe: MyRecipeItem) {
  return {
    id: recipe.id,
    title: recipe.title,
    summary: recipe.summary,
    cuisine: recipe.cuisine,
    cooking_time: recipe.cooking_time,
    difficulty: recipe.difficulty,
    servings: recipe.servings,
    tags: recipe.tags,
    diets: recipe.diets,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    thumbnail_url: recipe.thumbnail_url,
    // 원본 행의 ispublic은 카드에서 토글해도 갱신되지 않으므로 화면 상태를 사용
    ispublic: recipe.isPublic,
  };
}
