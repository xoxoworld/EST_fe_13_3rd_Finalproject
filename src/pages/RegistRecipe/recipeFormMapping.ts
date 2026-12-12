// 레시피 등록 폼 ↔ recipes 테이블 행 매핑 (AI 프리셋 · 임시저장 · 수정 공통)

export interface PublishOptions {
  isPublic: boolean;
  allowAiRecommendation: boolean;
  allowCommentsAndReviews: boolean;
}

export const DEFAULT_PUBLISH_OPTIONS: PublishOptions = {
  isPublic: true,
  allowAiRecommendation: true,
  allowCommentsAndReviews: true,
};

// 재료는 AI 결과 / DB에서 추가 필드(amount 등)를 가진 채로 들어오므로 그대로 보존한다.
export interface FormIngredient {
  id?: string;
  name?: string;
  isSubstitutable?: boolean;
  substituteName?: string;
  [key: string]: unknown;
}

export interface RecipeStep {
  step?: number;
  title?: string;
  description?: string;
  time?: string;
  tip?: string | null;
  image?: string;
  [key: string]: unknown;
}

export interface RecipeFormData {
  title: string;
  description: string;
  category: string;
  cookingTime: string;
  difficulty: string;
  servings: string;
  tags: string[];
  diet_goal: string;
  ingredients: FormIngredient[];
  cookingSteps: RecipeStep[];
  images: string[];
  thumbnail_url: string;
  publishOptions: PublishOptions;
}

// recipes 테이블 중 폼이 다루는 컬럼 (AI 프리셋도 같은 키를 사용)
export interface RecipeRowFields {
  title: string;
  summary: string;
  cuisine: string;
  cooking_time: string;
  difficulty: string;
  servings: string;
  tags: string[];
  diets: string;
  ingredients: FormIngredient[];
  steps: RecipeStep[];
  thumbnail_url: string;
  ispublic: boolean;
}

export type RecipeRowInput = { [K in keyof RecipeRowFields]?: RecipeRowFields[K] | null };

export function emptyFormData(): RecipeFormData {
  return {
    title: "",
    description: "",
    category: "한식",
    cookingTime: "10분 이내",
    difficulty: "초간단",
    servings: "1인분",
    tags: [],
    diet_goal: "해당없음",
    ingredients: [],
    cookingSteps: [],
    images: [],
    thumbnail_url: "",
    publishOptions: { ...DEFAULT_PUBLISH_OPTIONS },
  };
}

export function recipeRowToFormData(row: RecipeRowInput): RecipeFormData {
  const base = emptyFormData();
  const steps = row.steps || [];

  return {
    title: row.title || base.title,
    description: row.summary || base.description,
    category: row.cuisine || base.category,
    cookingTime: row.cooking_time || base.cookingTime,
    difficulty: row.difficulty || base.difficulty,
    servings: row.servings || base.servings,
    tags: row.tags || [],
    diet_goal: row.diets || base.diet_goal,
    ingredients: row.ingredients || [],
    cookingSteps: steps,
    images: steps.map((s) => s.image).filter((img): img is string => Boolean(img)),
    thumbnail_url: row.thumbnail_url || base.thumbnail_url,
    publishOptions: { ...DEFAULT_PUBLISH_OPTIONS, isPublic: row.ispublic ?? true },
  };
}

// 대체 재료를 "이름(대체재료)" 형태로 결합
function withSubstitute(item: FormIngredient): FormIngredient {
  if (item.isSubstitutable && item.substituteName?.trim()) {
    const baseName = item.name?.trim() || "";
    const subName = item.substituteName.trim();
    const finalName = baseName.includes(`(${subName})`) ? baseName : `${baseName}(${subName})`;
    return { ...item, name: finalName };
  }
  return item;
}

export function formDataToRecipeRow(form: RecipeFormData): RecipeRowFields {
  return {
    title: form.title,
    summary: form.description,
    cuisine: form.category,
    cooking_time: form.cookingTime,
    difficulty: form.difficulty,
    servings: form.servings,
    tags: form.tags,
    diets: form.diet_goal,
    ingredients: (form.ingredients || []).map(withSubstitute),
    steps: form.cookingSteps,
    thumbnail_url: form.thumbnail_url,
    ispublic: form.publishOptions.isPublic,
  };
}

export type EditableIngredient = {
  id: string;
  name: string;
  isSubstitutable: boolean;
  substituteName: string;
};

// Step 2 재료 입력 상태용 정규화
export function toFormIngredients(raw: ReadonlyArray<string | FormIngredient | { [key: string]: unknown }>): EditableIngredient[] {
  return raw.map((item, idx) => {
    if (typeof item === "string") {
      return { id: `item-${idx + 1}`, name: item, isSubstitutable: false, substituteName: "" };
    }
    return {
      id: typeof item.id === "string" && item.id ? item.id : `item-${idx + 1}`,
      name: typeof item.name === "string" ? item.name : "",
      isSubstitutable: Boolean(item.isSubstitutable),
      substituteName: typeof item.substituteName === "string" ? item.substituteName : "",
    };
  });
}
