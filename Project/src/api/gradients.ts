import { supabase } from "../utils/supabase";
import type { RecommendItem } from "../utils/recommendGradient";

interface GradientRow {
  id: string;
  name: string;
  type: RecommendItem["type"];
  angle: number;
  colors: string[];
  created_at: string;
}

/** 추천 그라데이션 불러오기 (좋아요 많은 순 → 최신순) */
export async function fetchGradients(section: "recommend" | "ready"): Promise<RecommendItem[]> {
  const { data, error } = await supabase
    .from("gradients")
    .select("id, name, type, angle, colors, created_at")
    .eq("section", section)
    .order("like_count", { ascending: false })
    .order("created_at", { ascending: false })
    .returns<GradientRow[]>();
  if (error) throw new Error(error.message);

  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    angle: r.angle,
    colors: r.colors,
    createdAt: r.created_at,
  }));
}

/** 내가 좋아요 누른 그라데이션 id 목록 */
export async function fetchLikedGradientIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("gradient_likes")
    .select("gradient_id")
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => r.gradient_id as string);
}

/** 좋아요 / 취소 저장 */
export async function setGradientLike(userId: string, gradientId: string, like: boolean) {
  if (like) {
    const { error } = await supabase
      .from("gradient_likes")
      .insert({ user_id: userId, gradient_id: gradientId });
    if (error && error.code !== "23505") throw new Error(error.message); // 이미 눌렀으면 무시
  } else {
    const { error } = await supabase
      .from("gradient_likes")
      .delete()
      .eq("user_id", userId)
      .eq("gradient_id", gradientId);
    if (error) throw new Error(error.message);
  }
}