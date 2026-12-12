// recipes 테이블 및 관련 화면에서 사용하는 공통 타입
// (Supabase 생성 타입을 쓸 수 없어 실제 사용 컬럼 기준으로 정의)

export type RecipeId = string | number;

export interface RecipeStep {
  step?: number;
  title?: string;
  description?: string;
  time?: string;
  tip?: string;
  image?: string;
}

export interface RecipeIngredientObject {
  id?: string;
  name?: string;
  amount?: string;
  quantity?: string;
  unit?: string;
  isSubstitutable?: boolean;
  substituteName?: string;
}

export type RecipeIngredient = string | RecipeIngredientObject;

export interface AiStepSummary {
  step?: number;
  title?: string;
  summary?: string;
}

export interface AuthorProfile {
  user_id?: string;
  nickname?: string | null;
  avatar_url?: string | null;
}

export interface Recipe {
  id: RecipeId;
  user_id?: string | null;
  title?: string | null;
  summary?: string | null;
  cuisine?: string | null;
  cooking_time?: string | null;
  difficulty?: string | null;
  servings?: string | null;
  tags?: string[] | null;
  diets?: string | null;
  ingredients?: RecipeIngredient[] | null;
  steps?: RecipeStep[] | null;
  thumbnail_url?: string | null;
  ispublic?: boolean | null;
  istempsaved?: boolean | null;
  view_count?: number | null;
  like_count?: number | null;
  rating?: number | null;
  created_at?: string | null;
  nickname?: string | null;
  author_avatar?: string | null;
  comments_count?: number | null;
  ai_step_summaries?: AiStepSummary[] | null;
  profile?: AuthorProfile | null;
}

export interface RecipeComment {
  id: RecipeId;
  recipe_id?: RecipeId;
  user_id?: string | null;
  nickname?: string | null;
  content?: string | null;
  rating?: number | null;
  image_url?: string | null;
  created_at?: string | null;
  profile?: AuthorProfile | null;
}

// toggle_recipe_like RPC 응답
export interface ToggleLikeResult {
  is_liked?: boolean;
  new_like_count?: number;
}
