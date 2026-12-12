// 스마트 장보기 · AI 냉장고 순수 로직 (React / Supabase 의존성 없음)

export type CartCategory = "채소/과일" | "정육/계란" | "수산/해산물" | "양념/오일" | "가공/유제품/기타";

export interface CartItem {
  id: string;
  name: string;
  amount: string;
  category: CartCategory;
  checked: boolean;
  fromRecipe: string;
  createdAt: string;
}

export type CartInput = string | { name?: string; amount?: string; quantity?: string; category?: CartCategory };

export interface MergeDeps {
  makeId?: () => string;
  now?: () => string;
}

export const DEFAULT_FRIDGE_TAGS: readonly string[] = ["계란", "양파", "대파", "김치", "두부", "닭가슴살"];

const VEG_KEYWORDS = [
  "양파", "대파", "파", "마늘", "고추", "감자", "당근", "배추", "김치", "토마토",
  "버섯", "오이", "호박", "양배추", "파프리카", "브로콜리", "시금치", "아보카도",
  "레몬", "사과", "바나나", "깻잎", "무", "샐러리", "채소", "가지", "숙주", "콩나물", "상추",
];

const MEAT_KEYWORDS = [
  "닭가슴살", "닭", "닭고기", "소고기", "돼지고기", "삼겹살", "목살", "계란", "달걀",
  "베이컨", "햄", "스팸", "소시지", "고기", "우삼겹", "차돌박이", "다짐육",
];

const SEAFOOD_KEYWORDS = [
  "연어", "새우", "바지락", "조개", "오징어", "굴", "명란", "멸치", "참치", "어묵",
  "미역", "해산물", "생선", "고등어", "낙지", "문어", "게살", "꽃게", "홍합",
];

const SEASONING_KEYWORDS = [
  "간장", "고추장", "된장", "소금", "설탕", "후추", "참기름", "들기름", "올리브유",
  "식용유", "식초", "맛술", "굴소스", "케첩", "마요네즈", "버터", "꿀", "고춧가루",
  "다진마늘", "양념", "소스", "카레", "짜장", "시즈닝", "파슬리", "바질",
];

// 스마트 카테고리 자동 분류기
export function classifyCategory(name = ""): CartCategory {
  const lower = name.toLowerCase();

  // 가장 길게 일치하는 키워드의 코너로 분류합니다.
  // (예: "고추장"은 "고추"(채소)보다 "고추장"(양념)이 더 길게 일치 → 양념/오일)
  const corners: [CartCategory, string[]][] = [
    ["채소/과일", VEG_KEYWORDS],
    ["정육/계란", MEAT_KEYWORDS],
    ["수산/해산물", SEAFOOD_KEYWORDS],
    ["양념/오일", SEASONING_KEYWORDS],
  ];
  let best: { corner: CartCategory; length: number } = { corner: "가공/유제품/기타", length: 0 };
  for (const [corner, keywords] of corners) {
    for (const k of keywords) {
      if (k.length > best.length && lower.includes(k)) best = { corner, length: k.length };
    }
  }
  return best.corner;
}

// 텍스트에서 재료명과 수량 자동 분리 (예: "양파 1개" -> name: "양파", amount: "1개")
export function parseIngredientText(text = ""): { name: string; amount: string } {
  let clean = text.replace(/^[☑️•\-\*\s]+/, "").trim();
  clean = clean.replace(/\(.*?\)/g, "").trim(); // 괄호 제거

  const parts = clean.split(/\s+/);
  if (parts.length > 1) {
    const lastPart = parts[parts.length - 1];
    // 마지막 단어가 수량 단위(개, g, ml, 모, 단, 큰술, 작은술 등)를 포함하는 경우
    if (/\d+|[개gmlkg모단봉병줌큰술스푼컵]/.test(lastPart)) {
      return { name: parts.slice(0, -1).join(" "), amount: lastPart };
    }
  }

  return { name: clean, amount: "" };
}

function defaultId(): string {
  return `cart-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * 장바구니에 재료를 병합한다.
 * - 이름(대소문자 무시)이 같은 미완료 항목이 있으면 수량을 ", "로 이어붙인다.
 * - 없으면 새 항목을 목록 앞에 추가한다.
 */
export function mergeIntoCart(
  prev: CartItem[],
  inputs: CartInput[],
  fromRecipe: string,
  deps: MergeDeps = {},
): { items: CartItem[]; addedCount: number } {
  const makeId = deps.makeId ?? defaultId;
  const now = deps.now ?? (() => new Date().toISOString());

  const items = [...prev];
  let addedCount = 0;

  for (const input of inputs) {
    const rawText = typeof input === "string" ? input : input.name || "";
    const parsed = parseIngredientText(rawText);
    const name = parsed.name || rawText.trim();
    if (!name) continue;

    const explicitAmount = typeof input === "object" ? input.amount || input.quantity : "";
    const amount = explicitAmount || parsed.amount || "";
    const category = (typeof input === "object" && input.category) || classifyCategory(name);

    const existingIdx = items.findIndex((it) => !it.checked && it.name.toLowerCase() === name.toLowerCase());

    if (existingIdx !== -1) {
      const existing = items[existingIdx];
      items[existingIdx] = {
        ...existing,
        amount: amount ? `${existing.amount ? existing.amount + ", " : ""}${amount}` : existing.amount,
        fromRecipe: fromRecipe || existing.fromRecipe,
      };
    } else {
      items.unshift({
        id: makeId(),
        name,
        amount,
        category,
        checked: false,
        fromRecipe: fromRecipe || "",
        createdAt: now(),
      });
      addedCount++;
    }
  }

  return { items, addedCount };
}

// 냉장고 태그에 재료 추가 (공백 제거, 빈 값·중복 제외, 순서 유지)
export function addFridgeTags(existing: readonly string[], names: readonly string[]): { tags: string[]; added: number } {
  const tags = [...existing];
  let added = 0;

  for (const raw of names) {
    const name = raw.trim();
    if (name && !tags.includes(name)) {
      tags.push(name);
      added++;
    }
  }

  return { tags, added };
}
