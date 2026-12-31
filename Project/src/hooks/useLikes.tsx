import { useCallback, useSyncExternalStore } from "react";
import toast from "react-hot-toast";

import Success from "../assets/icons/success.svg?react";
import { supabase } from "../utils/supabase";
import { formatLikes, parseLikes, type LikeId } from "../utils/likes";

// ---------------------------------------------------------------------------
// 좋아요 상태 저장소 (모든 페이지가 같은 상태를 공유)
// 좋아요 = 색상표 보관소(library_items)에 source='liked' 로 저장

interface LikeState {
  userId: string | null;
  /** 지금 좋아요 눌린 팔레트 id */
  liked: Set<string>;
  /**
   * 좋아요를 누른 팔레트의 최신 좋아요 수 (누른 직후 DB에서 다시 읽은 값)
   * 여기 값이 있으면 화면에 넘어온 숫자보다 이 값을 우선 사용
   */
  counts: Map<string, number>;
  /** 보관함 내용이 바뀔 때마다 +1 (보관소 페이지 / 사이드바 개수가 다시 불러오는 신호) */
  version: number;
}

let state: LikeState = { userId: null, liked: new Set(), counts: new Map(), version: 0 };
const listeners = new Set<() => void>();
const pending = new Set<string>(); // 저장 중인 팔레트 (연타 방지)

function setState(next: Partial<LikeState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void) => {
  init();
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => state;

/** 좋아요 목록을 불러왔거나 불러오는 중인 사용자 id (같은 사용자면 다시 조회하지 않음) */
let loadedFor: string | null = null;

/** 로그인한 사용자의 좋아요 목록 불러오기 */
async function load(userId: string | null) {
  if (!supabase) return;
  if (!userId) {
    loadedFor = null;
    if (state.userId) setState({ userId: null, liked: new Set(), counts: new Map() });
    return;
  }
  if (loadedFor === userId) return; // 토큰 갱신 / 첫 로딩 이벤트 등 같은 사용자면 생략
  loadedFor = userId;

  const { data, error } = await supabase
    .from("library_items")
    .select("liked_palette_id")
    .eq("user_id", userId) // 안전장치: RLS 와 별개로 내 것만
    .eq("source", "liked")
    .is("deleted_at", null);
  if (error) {
    console.error("좋아요 목록을 불러오지 못했습니다.", error);
    loadedFor = null; // 다음에 다시 시도
    return;
  }
  if (loadedFor !== userId) return; // 그 사이 로그아웃 / 다른 계정으로 바뀜
  const ids = new Set(
    (data ?? []).map((r) => r.liked_palette_id).filter((v): v is string => Boolean(v))
  );
  // version 은 올리지 않음 (보관소 / 개수는 로그인 사용자가 바뀔 때 알아서 다시 불러옴)
  setState({ userId, liked: ids, counts: new Map() });
}

let initialized = false;
function init() {
  if (initialized || !supabase) return;
  initialized = true;
  const client = supabase;
  client.auth.getSession().then(({ data }) => load(data.session?.user.id ?? null));
  client.auth.onAuthStateChange((_event, session) => {
    // 콜백 안에서 바로 Supabase를 호출하면 멈출 수 있어 한 번 미룸
    setTimeout(() => load(session?.user.id ?? null), 0);
  });
}

/**
 * 좋아요 목록을 DB에서 다시 불러오기 (보관함에서 삭제한 뒤 등)
 * 휴지통으로 간 좋아요는 "안 누른 상태"로 바뀜
 */
export async function reloadLikes() {
  const userId = state.userId;
  loadedFor = null;
  await load(userId);
}

/**
 * 보관함 내용이 바뀌었다고 알림 (좋아요 외에 보관함에 추가될 때 호출)
 * → 보관소 페이지 / 사이드바 개수가 다시 불러옴
 */
export function notifyLibraryChanged() {
  setState({ version: state.version + 1 });
}

function showAddedToast() {
  toast("보관함에 추가되었습니다", {
    icon: (
      <span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
        <Success />
      </span>
    ),
    className: "custom-copy-toast",
  });
}

/**
 * 좋아요 누르기 / 취소 (DB 저장)
 * 화면은 바로 바꾸고 저장은 뒤에서 진행 (실패하면 되돌림)
 * @returns 누르기가 받아들여졌으면 true (로그인 안 함 / 저장 중이면 false)
 */
function toggleLikeInDb(rawId: LikeId, baseLikes: string | number): boolean {
  const id = String(rawId);
  const userId = state.userId;
  if (!supabase || !userId) {
    toast.error("로그인이 필요합니다.");
    return false;
  }
  if (pending.has(id)) return false;
  pending.add(id);

  const willLike = !state.liked.has(id);
  const prevLiked = state.liked;
  const prevCounts = state.counts;
  const current = state.counts.get(id) ?? parseLikes(baseLikes);

  // 화면 먼저 바꾸고 (좋아요 수 ±1)
  const nextLiked = new Set(prevLiked);
  if (willLike) nextLiked.add(id);
  else nextLiked.delete(id);
  const nextCounts = new Map(prevCounts);
  nextCounts.set(id, Math.max(0, current + (willLike ? 1 : -1)));
  setState({ liked: nextLiked, counts: nextCounts });

  const client = supabase;
  void saveLike(client, userId, id, willLike).then(async (errorMessage) => {
    pending.delete(id);
    if (errorMessage) {
      setState({ liked: prevLiked, counts: prevCounts }); // 실패하면 되돌림
      toast.error(`좋아요를 저장하지 못했습니다. (${errorMessage})`);
      return;
    }
    // 저장 후 DB의 실제 좋아요 수로 맞춤 (다른 사람이 누른 것까지 반영)
    const { data } = await client.from("palettes").select("like_count").eq("id", id).maybeSingle();
    if (typeof data?.like_count === "number") {
      const synced = new Map(state.counts);
      synced.set(id, data.like_count);
      setState({ counts: synced });
    }
    setState({ version: state.version + 1 });
    if (willLike) showAddedToast();
  });
  return true;
}

/** DB 저장. 실패하면 오류 메시지, 성공하면 null */
async function saveLike(
  client: NonNullable<typeof supabase>,
  userId: string,
  id: string,
  willLike: boolean
): Promise<string | null> {
  if (!willLike) {
    const { error } = await client
      .from("library_items")
      .delete()
      .eq("liked_palette_id", id)
      .eq("user_id", userId);
    return error?.message ?? null;
  }

  const { error } = await client
    .from("library_items")
    .insert({ user_id: userId, source: "liked", palette_id: id, liked_palette_id: id });
  if (error?.code !== "23505") return error?.message ?? null;

  // 휴지통에 같은 팔레트가 있으면 새로 넣지 않고 복구
  const { error: restoreError } = await client
    .from("library_items")
    .update({ deleted_at: null })
    .eq("liked_palette_id", id)
    .eq("user_id", userId); // 안전장치: 내 항목만 복구
  return restoreError?.message ?? null;
}

// ---------------------------------------------------------------------------

/**
 * 좋아요 기능 훅
 *
 * const { isLiked, toggleLike, getLikeCount, version } = useLikes();
 * isLiked(id)               // 눌렀는지
 * toggleLike(id, 12)        // 누르기 / 취소 → 보관함에 추가 / 제거 (로그인 필요, 12 = 지금 화면의 좋아요 수)
 * getLikeCount(id, 12)      // 화면에 보여줄 좋아요 수 (방금 누른 것은 최신 값)
 * version                   // 좋아요가 바뀔 때마다 증가
 */
export function useLikes() {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const isLiked = useCallback((id: LikeId) => snap.liked.has(String(id)), [snap]);

  const toggleLike = useCallback(
    (id: LikeId, baseLikes: string | number) => toggleLikeInDb(id, baseLikes),
    []
  );

  // 방금 누른 팔레트는 저장소의 최신 값, 나머지는 화면에 넘어온 DB 값 그대로
  // (보관소처럼 DB에서 새로 불러온 숫자에 +1을 또 더하지 않음)
  const getLikeCount = useCallback(
    (id: LikeId, baseLikes: string | number) =>
      formatLikes(snap.counts.get(String(id)) ?? parseLikes(baseLikes)),
    [snap]
  );

  return { isLiked, toggleLike, getLikeCount, version: snap.version };
}
