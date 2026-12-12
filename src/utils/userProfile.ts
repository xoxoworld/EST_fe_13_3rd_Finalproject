import type { User } from "@supabase/supabase-js";

/**
 * Supabase Auth user metadata에서 닉네임 반환
 */
export function getUserNickname(user: User | null | undefined): string {
  return (
    user?.user_metadata?.nickname ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "사용자"
  );
}

/**
 * profiles 데이터를 우선 사용하고,
 * 없으면 기존 저장된 닉네임으로 fallback
 */
export function getProfileNickname(
  profile: { nickname?: string | null } | null | undefined,
  fallbackNickname = "사용자",
): string {
  return profile?.nickname || fallbackNickname || "사용자";
}
