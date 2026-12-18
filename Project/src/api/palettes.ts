import { supabase } from "../utils/supabase";

/** 메인 페이지 카드에서 쓰는 팔레트 형태 */
export interface PaletteItem {
  id: string | number;
  /** "#F4F4F4" 형태 5개 : 메인 배경, 서브 배경, 메인 포인트, 서브 포인트, 구분선 */
  colors: string[];
  paletteName: string;
  /** "#UI/UX" 형태 */
  tags: string[];
  likes: string | number;
}

/** palettes 테이블에서 받아오는 행 */
interface PaletteRow {
  id: string;
  name: string;
  colors: { key: string; hex: string; alpha: number }[];
  like_count: number;
  palette_tags: { tags: { name: string } | null }[];
}

/**
 * 팔레트 모음(운영자가 추가한 팔레트) 불러오기
 * 좋아요 많은 순 → 최신순
 */
export async function fetchCuratedPalettes(): Promise<PaletteItem[]> {
  if (!supabase) {
    throw new Error("Supabase 연결 설정(.env)이 없습니다.");
  }

  const { data, error } = await supabase
    .from("palettes")
    .select("id, name, colors, like_count, palette_tags(tags(name))")
    .eq("kind", "curated")
    .order("like_count", { ascending: false })
    .order("created_at", { ascending: false })
    .returns<PaletteRow[]>();

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    colors: row.colors.map((c) => `#${c.hex}`),
    paletteName: row.name,
    tags: row.palette_tags
      .map((pt) => pt.tags?.name)
      .filter((name): name is string => Boolean(name))
      .map((name) => `#${name}`),
    likes: row.like_count,
  }));
}
