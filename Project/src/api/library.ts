import { supabase } from "../utils/supabase";
import { toPaletteItem, type PaletteItem, type PaletteRow } from "./palettes";
import { sortByLikes } from "../utils/likes";

/** 색상표 보관소 카드 한 장 */
export interface LibraryEntry {
  /** library_items.id */
  id: string;
  /** liked: 팔레트 모음에서 좋아요로 추가 / created: 색상 만들기에서 직접 추가 */
  source: "liked" | "created";
  /** 좋아요 버튼이 가리킬 팔레트 (좋아요한 원본) */
  likeId: string;
  /** curated: 팔레트 모음(메인)의 팔레트 / personal: 사용자가 만든 팔레트 */
  kind: "curated" | "personal";
  palette: PaletteItem;
}

interface LibraryRow {
  id: string;
  source: "liked" | "created";
  liked_palette_id: string | null;
  palette: PaletteRow | null;
}

/**
 * 내 색상표 보관소 불러오기 (휴지통 제외, 좋아요 많은 순 → 최근 추가순)
 * 로그인한 사용자 본인 것만 (RLS + user_id 조건 이중으로)
 */
export async function fetchLibrary(userId: string): Promise<LibraryEntry[]> {
  if (!supabase) throw new Error("Supabase 연결 설정(.env)이 없습니다.");

  const { data, error } = await supabase
    .from("library_items")
    .select(
      "id, source, liked_palette_id, palette:palettes!library_items_palette_id_fkey(id, kind, name, colors, like_count, palette_tags(tags(name)))"
    )
    .eq("user_id", userId) // 안전장치: RLS 와 별개로 내 것만
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .returns<LibraryRow[]>();

  if (error) throw new Error(error.message);

  // 같은 팔레트가 두 번 들어있으면 한 장만 (어드민이 직접 올린 팔레트에 좋아요까지 누른 경우 등)
  // → "직접 만든" 항목을 우선
  const byPalette = new Map<string, LibraryEntry>();
  for (const row of data ?? []) {
    if (!row.palette) continue;
    const entry: LibraryEntry = {
      id: row.id,
      source: row.source,
      likeId: row.liked_palette_id ?? row.palette.id,
      kind: row.palette.kind ?? "personal",
      palette: toPaletteItem(row.palette),
    };
    const prev = byPalette.get(row.palette.id);
    if (!prev || (prev.source === "liked" && entry.source === "created")) {
      byPalette.set(row.palette.id, entry);
    }
  }
  // 좋아요 수가 많은 순 (같으면 최근에 보관한 순)
  return sortByLikes([...byPalette.values()], (entry) => entry.palette.likes);
}

/**
 * 내 보관함 팔레트 수 (휴지통 제외)
 * 보관소 페이지처럼 같은 팔레트는 한 번만 셈
 */
export async function fetchLibraryCount(userId: string): Promise<number> {
  if (!supabase) throw new Error("Supabase 연결 설정(.env)이 없습니다.");

  const { data, error } = await supabase
    .from("library_items")
    .select("palette_id")
    .eq("user_id", userId) // 안전장치: RLS 와 별개로 내 것만
    .is("deleted_at", null);

  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((row) => row.palette_id)).size;
}

/**
 * 보관함에서 팔레트 삭제 (휴지통으로 이동: deleted_at 기록)
 * 같은 팔레트가 "직접 만듦 + 좋아요"로 두 번 들어있어도 함께 삭제
 */
export async function trashLibraryPalette(paletteId: string | number, userId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase 연결 설정(.env)이 없습니다.");

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("library_items")
    .update({ deleted_at: now, updated_at: now })
    .eq("user_id", userId)
    .eq("palette_id", String(paletteId))
    .is("deleted_at", null)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("삭제할 수 없는 팔레트입니다.");
}
