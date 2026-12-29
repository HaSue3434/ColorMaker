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
export interface PaletteRow {
  id: string;
  kind?: "curated" | "personal";
  name: string;
  colors: { key: string; hex: string; alpha: number }[];
  like_count: number;
  palette_tags: { tags: { name: string } | null }[];
}

/**
 * 팔레트 모음(운영자가 추가한 팔레트) 불러오기
 * 좋아요 많은 순 → 최신순
 */
// 같은 순간에 여러 번 불려도 요청은 한 번만 (개발 모드에서 화면이 두 번 그려질 때 등)
let curatedInflight: Promise<PaletteItem[]> | null = null;

export function fetchCuratedPalettes(): Promise<PaletteItem[]> {
  if (!curatedInflight) {
    curatedInflight = requestCuratedPalettes().finally(() => {
      curatedInflight = null;
    });
  }
  return curatedInflight;
}

async function requestCuratedPalettes(): Promise<PaletteItem[]> {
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

  return (data ?? []).map(toPaletteItem);
}

/** DB 행 → 카드에서 쓰는 형태 */
export function toPaletteItem(row: PaletteRow): PaletteItem {
  return {
    id: row.id,
    colors: row.colors.map((c) => `#${c.hex}`),
    paletteName: row.name,
    tags: row.palette_tags
      .map((pt) => pt.tags?.name)
      .filter((name): name is string => Boolean(name))
      .map((name) => `#${name}`),
    likes: row.like_count,
  };
}

// ---------------------------------------------------------------------------
// 저장 (색상 만들기 페이지의 "색상 추가" 버튼)

export interface NewPaletteInput {
  name: string;
  /** 메인 배경, 서브 배경, 메인 포인트, 서브 포인트, 구분선 순서 5개 (# 없는 HEX) */
  colors: { hex: string; alpha: number }[];
  /** 카테고리 이름 (tags 테이블에 있는 이름) */
  tags: string[];
  tone?: string;
}

function requireClient() {
  if (!supabase) throw new Error("Supabase 연결 설정(.env)이 없습니다.");
  return supabase;
}

/** 어드민: 팔레트 모음(메인 페이지)에 추가 + 어드민 보관함에도 추가 */
export async function addCuratedPalette(input: NewPaletteInput): Promise<string> {
  const { data, error } = await requireClient().rpc("admin_add_curated_palette", {
    p_name: input.name,
    p_colors: input.colors.map((c) => `#${c.hex}`),
    p_tags: input.tags,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

/** 일반 사용자: 내 팔레트로 저장 + 색상표 보관소에 "내 팔레트"로 추가 */
export async function createPersonalPalette(input: NewPaletteInput): Promise<string> {
  const { data, error } = await requireClient().rpc("create_personal_palette", {
    p_name: input.name,
    p_colors: input.colors,
    p_tags: input.tags,
    p_tone: input.tone ?? null,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

/**
 * 어드민: 팔레트 모음의 팔레트를 DB에서 완전히 삭제
 * (연결된 카테고리, 모든 사용자의 보관함 항목도 함께 삭제됨)
 */
export async function deleteCuratedPalette(id: string | number): Promise<void> {
  const { data, error } = await requireClient()
    .from("palettes")
    .delete()
    .eq("id", String(id))
    .eq("kind", "curated")
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("삭제할 수 없는 팔레트입니다. (관리자만 삭제 가능)");
}
