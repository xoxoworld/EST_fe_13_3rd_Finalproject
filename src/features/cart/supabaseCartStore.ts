import type { SupabaseClient } from "@supabase/supabase-js";
import type { CartCategory, CartItem } from "./cartLogic";
import type { CartStore } from "./cartStore";

// supabase/migrations/20261213000000_cart_and_fridge.sql 의 cart_items 행
interface CartItemRow {
  id: string;
  user_id: string;
  name: string;
  amount: string;
  category: string;
  checked: boolean;
  from_recipe: string;
  created_at: string;
}

function toItem(row: CartItemRow): CartItem {
  return {
    id: row.id,
    name: row.name,
    amount: row.amount,
    category: row.category as CartCategory,
    checked: row.checked,
    fromRecipe: row.from_recipe,
    createdAt: row.created_at,
  };
}

function toRow(item: CartItem, userId: string): CartItemRow {
  return {
    id: item.id,
    user_id: userId,
    name: item.name,
    amount: item.amount,
    category: item.category,
    checked: item.checked,
    from_recipe: item.fromRecipe,
    created_at: item.createdAt,
  };
}

// 실패 시 throw — 호출하는 쪽(CartContext)이 화면 상태를 유지하고 경고를 띄운다.
export function createSupabaseCartStore(client: SupabaseClient, userId: string): CartStore {
  return {
    async loadCart() {
      const { data, error } = await client
        .from("cart_items")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ((data ?? []) as CartItemRow[]).map(toItem);
    },

    async saveCart(items) {
      if (items.length > 0) {
        const { error } = await client.from("cart_items").upsert(items.map((i) => toRow(i, userId)));
        if (error) throw error;
      }

      // 목록에서 빠진 항목 삭제
      let del = client.from("cart_items").delete().eq("user_id", userId);
      if (items.length > 0) {
        del = del.not("id", "in", `(${items.map((i) => `"${i.id.replace(/"/g, '""')}"`).join(",")})`);
      }
      const { error: deleteError } = await del;
      if (deleteError) throw deleteError;
    },

    async loadFridge() {
      const { data, error } = await client
        .from("fridge_items")
        .select("name")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return ((data ?? []) as { name: string }[]).map((r) => r.name);
    },

    async saveFridge(tags) {
      if (tags.length > 0) {
        const { error } = await client
          .from("fridge_items")
          .upsert(tags.map((name) => ({ user_id: userId, name })), { onConflict: "user_id,name", ignoreDuplicates: true });
        if (error) throw error;
      }

      let del = client.from("fridge_items").delete().eq("user_id", userId);
      if (tags.length > 0) {
        del = del.not("name", "in", `(${tags.map((t) => `"${t.replace(/"/g, '""')}"`).join(",")})`);
      }
      const { error: deleteError } = await del;
      if (deleteError) throw deleteError;
    },
  };
}
