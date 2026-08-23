import React, { useState, useEffect } from "react";
import { Layout } from "../../components";
import SEO from "../../components/SEO";
import { useNotification } from "../../context/NotificationContext";
import { supabase } from "../../lib/supabaseClient";
import type {
  HomeRecipe,
  MatchRecipe,
  MealPlanItem,
  BackupMeal,
  HomeReview,
} from "../../types/home";

import HeroSection from "./components/HeroSection";
import TodayRecipeSection from "./components/TodayRecipeSection";
import EditorPickSection from "./components/EditorPickSection";
import FridgeAiSection from "./components/FridgeAiSection";
import WeeklyMealPlanSection from "./components/WeeklyMealPlanSection";
import ReviewSliderSection from "./components/ReviewSliderSection";
import CtaBannerSection from "./components/CtaBannerSection";

import "./Home.css";

// --- 상수 및 더미 데이터 (컴포넌트 외부로 분리하여 렌더링 성능 최적화) ---
const categories: readonly string[] = [
  "전체",
  "한식",
  "양식",
  "중식",
  "일식",
  "디저트",
  "다이어트",
  "야식",
];

const recipeData: HomeRecipe[] = [
  {
    id: 1,
    category: "양식",
    title: "레몬 버터 연어 스테이크",
    author: "주말의셰프",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop",
    time: "30분",
    difficulty: "보통",
    rating: 4.9,
    likes: "2,104",
    comments: 341,
  },
  {
    id: 2,
    category: "다이어트",
    title: "채소로 만드는 두부 덮밥",
    author: "초록식탁",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    time: "20분",
    difficulty: "쉬움",
    rating: 4.9,
    likes: "1,567",
    comments: 288,
  },
  {
    id: 3,
    category: "양식",
    title: "봉골레 오일 파스타",
    author: "미드나잇키친",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?q=80&w=600&auto=format&fit=crop",
    time: "20분",
    difficulty: "보통",
    rating: 4.8,
    likes: "1,330",
    comments: 202,
  },
  {
    id: 4,
    category: "한식",
    title: "아보카도 명란 비빔밥",
    author: "건강식탁",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1553163147-622ab57be1c7?q=80&w=600&auto=format&fit=crop",
    time: "15분",
    difficulty: "매우 쉬움",
    rating: 4.7,
    likes: "1,120",
    comments: 156,
  },
  {
    id: 5,
    category: "중식",
    title: "바삭바삭 꿔바로우",
    author: "차이나키친",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?q=80&w=600&auto=format&fit=crop",
    time: "40분",
    difficulty: "보통",
    rating: 4.8,
    likes: "942",
    comments: 118,
  },
  {
    id: 6,
    category: "일식",
    title: "두툼한 수제 돈카츠",
    author: "도쿄키친",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1599321955726-e04842669811?q=80&w=600&auto=format&fit=crop",
    time: "35분",
    difficulty: "보통",
    rating: 4.9,
    likes: "1,205",
    comments: 184,
  },
  {
    id: 7,
    category: "디저트",
    title: "달콤 촉촉 바나나 푸딩",
    author: "달콤베이커리",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?q=80&w=600&auto=format&fit=crop",
    time: "15분",
    difficulty: "쉬움",
    rating: 4.7,
    likes: "863",
    comments: 92,
  },
  {
    id: 8,
    category: "야식",
    title: "매콤 달달 치즈 떡볶이",
    author: "야식마스터",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=100&auto=format&fit=crop",
    image: "https://images.unsplash.com/photo-1580651315530-69c8e0026377?q=80&w=600&auto=format&fit=crop",
    time: "20분",
    difficulty: "쉬움",
    rating: 4.9,
    likes: "2,408",
    comments: 310,
  },
];

function formatRelativeTime(dateString: string): string {
  const createdAt = new Date(dateString);
  const diff = Date.now() - createdAt.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "방금 전";
  if (diff < hour) return `${Math.floor(diff / minute)}분 전`;
  if (diff < day) return `${Math.floor(diff / hour)}시간 전`;
  if (diff < day * 2) return "어제";

  return createdAt.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const matchRecipes: MatchRecipe[] = [
  {
    title: "두부 닭가슴살 김치 볶음밥",
    desc: "보유하신 재료로 만들 수 있는 매콤 담백하고 단백질 가득한 한 그릇 메뉴에요.",
    image: "https://images.unsplash.com/photo-1553163147-622ab57be1c7?q=80&w=800&auto=format&fit=crop",
    time: "20분",
    difficulty: "쉬움",
    servings: "2인분",
  },
  {
    title: "백종원풍 파송송 계란국",
    desc: "계란 and 대파만으로 5분 만에 깊은 감칠맛을 내는 맑고 따뜻한 국 요리입니다.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=800&auto=format&fit=crop",
    time: "10분",
    difficulty: "매우 쉬움",
    servings: "1인분",
  },
  {
    title: "두부 김치 조림",
    desc: "두부와 숙성된 김치에 대파, 양파를 팍팍 넣고 자글자글 끓여낸 밥도둑 반찬입니다.",
    image: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?q=80&w=800&auto=format&fit=crop",
    time: "25분",
    difficulty: "보통",
    servings: "2인분",
  },
  {
    title: "양파 가득 닭가슴살 볶음",
    desc: "양파와 닭가슴살을 굴소스와 마늘로 볶아 든든한 다이어트 도시락으로 추천합니다.",
    image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop",
    time: "15분",
    difficulty: "쉬움",
    servings: "1인분",
  },
];

const backupMeals: BackupMeal[] = [
  { title: "포치드 에그 브런치", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop" },
  { title: "봉골레 오일 파스타", image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?q=80&w=400&auto=format&fit=crop" },
  { title: "버터 연어 스테이크", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=400&auto=format&fit=crop" },
  { title: "얼큰 순두부 계란탕", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400&auto=format&fit=crop" },
  { title: "매콤 크림 파스타", image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=400&auto=format&fit=crop" },
  { title: "든든 채소 샐러드 볼", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop" },
  { title: "밤 티라미수", image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?q=80&w=400&auto=format&fit=crop" },
  { title: "돼지고기 김치찌개", image: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?q=80&w=400&auto=format&fit=crop" },
  { title: "스팸 무스비", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop" },
];

const reviewsData: HomeReview[] = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop",
    dishName: "레몬 버터 연어",
    recipeName: "레몬 버터 연어 스테이크",
    username: "집밥러버",
    time: "2시간 전",
    text: "레몬 버터 연어 처음으로 만들어봤는데 대성공? 레몬양만 조절하면 완벽해요",
    likes: 128,
    comments: 24,
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    dishName: "두부 덮밥",
    recipeName: "냉장고 채소로 만드는 두부덮밥",
    username: "요리초보탈출",
    time: "5시간 전",
    text: "두부 덮밥 다이어트 중인데 진짜 든든하고 맛있어요. 매일 해먹는 중!",
    likes: 98,
    comments: 18,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=100&auto=format&fit=crop",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1580651315530-69c8e0026377?q=80&w=600&auto=format&fit=crop",
    dishName: "김치전",
    recipeName: "바삭한 김치 치즈전",
    username: "저녁마다요리",
    time: "어제",
    text: "김치전 바삭하게 부치는 팁 덕분에 인생 김치전 완성했습니다",
    likes: 210,
    comments: 41,
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop",
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
    dishName: "포치드 에그 브런치",
    recipeName: "포치드 에그 브런치 플레이트",
    username: "브런치소녀",
    time: "어제",
    text: "주말 브런치로 포치드 에그 플레이트를 만들었어요. 사진도 예쁘게 나옴!",
    likes: 174,
    comments: 33,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop",
  },
];

export default function Home(): React.ReactElement {
  const { showNotification } = useNotification();

  // 오늘 뭐 먹지? 레시피 섹션 상태
  const [selectedCategory, setSelectedCategory] = useState<string>("전체");
  const [wishedIds, setWishedIds] = useState<(number | string)[]>([]);
  const [dbRecipes, setDbRecipes] = useState<HomeRecipe[]>([]);
  const [recipesLoading, setRecipesLoading] = useState<boolean>(true);

  // 커뮤니티 후기 상태
  const [communityReviews, setCommunityReviews] = useState<HomeReview[]>([]);
  const [likedReviews, setLikedReviews] = useState<(number | string)[]>([]);

  // AI 냉장고 털기 섹션 상태
  const [tags, setTags] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("recipe_fridge_tags");
      return saved ? JSON.parse(saved) : ["계란", "양파", "대파", "김치", "두부", "닭가슴살"];
    } catch {
      return ["계란", "양파", "대파", "김치", "두부", "닭가슴살"];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("recipe_fridge_tags", JSON.stringify(tags));
    } catch (err) {
      console.warn("Save fridge tags error:", err);
    }
  }, [tags]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [recommendation, setRecommendation] = useState<MatchRecipe>({
    title: "두부 닭가슴살 김치 볶음밥",
    desc: "보유하신 재료로 만들 수 있는 매콤 담백하고 단백질 가득한 한 그릇 메뉴에요.",
    image: "https://images.unsplash.com/photo-1553163147-622ab57be1c7?q=80&w=800&auto=format&fit=crop",
    time: "20분",
    difficulty: "쉬움",
    servings: "2인분",
  });

  // 이번 주 식단 미리보기 섹션 상태
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [mealPlan, setMealPlan] = useState<MealPlanItem[]>([
    { id: "mon", day: "월", type: "아침", title: "밤 티라미수", image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?q=80&w=400&auto=format&fit=crop" },
    { id: "tue", day: "화", type: "점심", title: "든든 채소 샐러드 볼", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop" },
    { id: "wed", day: "수", type: "저녁", title: "매콤 크림 파스타", image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=400&auto=format&fit=crop" },
    { id: "thu", day: "목", type: "저녁", title: "얼큰 순두부 계란탕", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400&auto=format&fit=crop" },
    { id: "fri", day: "금", type: "저녁", title: "버터 연어 스테이크", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=400&auto=format&fit=crop" },
    { id: "sat", day: "토", type: "점심", title: "봉골레 오일 파스타", image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?q=80&w=400&auto=format&fit=crop" },
    { id: "sun", day: "일", type: "아침", title: "포치드 에그 브런치", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop" },
  ]);

  // Supabase에서 레시피 데이터 조회
  useEffect(() => {
    const fetchDbRecipes = async (): Promise<void> => {
      try {
        setRecipesLoading(true);
        const { data, error } = await supabase
          .from("recipes")
          .select("*")
          .order("like_count", { ascending: false, nullsFirst: false })
          .limit(8);

        if (error) throw error;

        if (data && data.length > 0) {
          const normalized: HomeRecipe[] = data.map((r: any) => ({
            id: r.id,
            category: r.cuisine || "기타",
            title: r.title,
            author: r.nickname || "레시피 장인",
            avatar: r.author_avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop",
            image: r.thumbnail_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
            time: r.cooking_time ? (String(r.cooking_time).includes("분") ? r.cooking_time : `${r.cooking_time}분`) : "30분",
            difficulty: r.difficulty || "보통",
            rating: r.rating || 4.8,
            likes: r.like_count !== undefined ? String(r.like_count) : "0",
            comments: r.comments_count || 0,
          }));
          setDbRecipes(normalized);
        }
      } catch (error) {
        console.warn("Supabase 조회 실패로 Fallback 더미 데이터를 사용합니다:", error);
      } finally {
        setRecipesLoading(false);
      }
    };

    fetchDbRecipes();
  }, []);

  // Supabase에서 커뮤니티 후기 조회
  useEffect(() => {
    const fetchCommunityReviews = async (): Promise<void> => {
      try {
        const { data, error } = await supabase
          .from("community_posts")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(10);

        if (error) throw error;

        if (data && data.length > 0) {
          const formatted: HomeReview[] = data.map((r: any) => ({
            id: r.id,
            image: r.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop",
            dishName: r.recipe_name || "맛있는 요리",
            recipeName: r.recipe_name ? `${r.recipe_name} 레시피` : "자유 이야기",
            username: r.nickname || "요리러버",
            time: formatRelativeTime(r.created_at),
            text: r.content || "정말 맛있게 만들어졌어요!",
            likes: r.like_count || 0,
            comments: r.comment_count || 0,
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop",
          }));
          setCommunityReviews(formatted);
        }
      } catch (error) {
        console.warn("커뮤니티 데이터를 가져오지 못해 로컬 더미 리뷰 데이터를 사용합니다:", error);
      }
    };

    fetchCommunityReviews();
  }, []);

  // 하이브리드 Fallback 필터링
  const activeRecipes: HomeRecipe[] = dbRecipes.length > 0 ? dbRecipes : recipeData;
  let filteredRecipes: HomeRecipe[] = activeRecipes.filter(
    (recipe) => selectedCategory === "전체" || recipe.category === selectedCategory,
  );

  if (dbRecipes.length > 0 && filteredRecipes.length === 0 && selectedCategory !== "전체") {
    filteredRecipes = recipeData.filter((recipe) => recipe.category === selectedCategory);
  }

  const activeReviews: HomeReview[] = communityReviews.length > 0 ? communityReviews : reviewsData;

  // 찜 토글
  const toggleWish = (id: number | string): void => {
    const isWished = wishedIds.includes(id);
    setWishedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (!isWished) {
      showNotification("관심 레시피에 추가되었습니다.", "success");
    } else {
      showNotification("관심 레시피에서 제외되었습니다.", "info");
    }
  };

  // 재료 태그 핸들러
  const handleAddTag = (newTag: string): void => {
    setTags((prev) => [...prev, newTag]);
    showNotification(`"${newTag}" 재료를 추가했습니다.`, "success");
  };

  const handleRemoveTag = (tagToRemove: string): void => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
    showNotification(`"${tagToRemove}" 재료를 삭제했습니다.`, "info");
  };

  // AI 레시피 추천 시뮬레이션
  const handleRecommend = (): void => {
    if (tags.length === 0) {
      showNotification("최소 한 개 이상의 재료를 입력해 주세요!", "warning");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const filtered = matchRecipes.filter((r) => r.title !== recommendation.title);
      const chosen = filtered[Math.floor(Math.random() * filtered.length)] || matchRecipes[0];
      setRecommendation(chosen);
      showNotification("새로운 AI 추천 레시피가 생성되었습니다. ✨", "success");
    }, 1200);
  };

  // 식단 개별 교체 제어
  const handleReplaceMeal = (id: string): void => {
    setReplacingId(id);
    const currentMeal = mealPlan.find((m) => m.id === id);
    if (!currentMeal) return;

    const filteredBackup = backupMeals.filter((b) => b.title !== currentMeal.title);
    const randomMeal = filteredBackup[Math.floor(Math.random() * filteredBackup.length)] || backupMeals[0];
    
    setMealPlan((prev) => 
      prev.map((m) => (m.id === id ? { ...m, title: randomMeal.title, image: randomMeal.image } : m)),
    );
    showNotification(`${currentMeal.day}요일 식단이 교체되었습니다.`, "success");

    setTimeout(() => {
      setReplacingId(null);
    }, 400);
  };

  // AI 일주일 식단 생성 제어
  const handleGeneratePlan = (): void => {
    setIsGeneratingPlan(true);
    setTimeout(() => {
      setIsGeneratingPlan(false);
      setMealPlan((prev) =>
        prev.map((m) => {
          const randomMeal = backupMeals[Math.floor(Math.random() * backupMeals.length)];
          return { ...m, title: randomMeal.title, image: randomMeal.image };
        }),
      );
      showNotification("AI가 새로운 일주일 맞춤형 식단을 구성했습니다! ✨", "success");
    }, 1200);
  };

  // 사용자 리뷰 좋아요 제어
  const toggleLikeReview = (id: number | string): void => {
    const isLiked = likedReviews.includes(id);
    setLikedReviews((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (!isLiked) {
      showNotification("리뷰를 추천했습니다.", "success");
    }
  };

  return (
    <Layout activeMenu="홈" fullWidth={true}>
      <SEO
        title="깃깔나는 레시피 - AI 냉장고 털기 및 맞춤형 식단 추천"
        description="남은 재료나 떠오른 메뉴를 입력하면 AI가 레시피와 요리 이미지를 추천해 드립니다. 일주일 맞춤형 식단과 인기 레시피를 만나보세요!"
        url="/"
      />

      {/* 1. 메인 히어로 섹션 */}
      <HeroSection />

      {/* 2. 오늘 뭐 먹지? 레시피 섹션 */}
      <TodayRecipeSection
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        recipes={filteredRecipes}
        wishedIds={wishedIds}
        onToggleWish={toggleWish}
        loading={recipesLoading}
      />

      {/* 3. 에디터 추천 섹션 */}
      <EditorPickSection />

      {/* 4. AI 냉장고 털기 섹션 (Vision AI 연동) */}
      <FridgeAiSection
        tags={tags}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
        onSetTags={setTags}
        recommendation={recommendation}
        onRecommend={handleRecommend}
        isLoading={isLoading}
        onNotify={showNotification}
      />

      {/* 5. 이번 주 식단 미리보기 섹션 */}
      <WeeklyMealPlanSection
        mealPlan={mealPlan}
        isGeneratingPlan={isGeneratingPlan}
        replacingId={replacingId}
        onReplaceMeal={handleReplaceMeal}
        onGeneratePlan={handleGeneratePlan}
      />

      {/* 6. 사용자 리뷰 섹션 */}
      <ReviewSliderSection
        reviews={activeReviews}
        likedReviews={likedReviews}
        onToggleLikeReview={toggleLikeReview}
      />

      {/* 7. 레시피 공유 배너 섹션 */}
      <CtaBannerSection />
    </Layout>
  );
}
