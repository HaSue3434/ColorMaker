import { useCallback, useSyncExternalStore } from "react";
import toast from "react-hot-toast";

import Success from "../assets/Icons/success.svg?react";
import { formatLikes, parseLikes, type LikeId } from "../utils/Likes";

// ---------------------------------------------------------------------------
// 좋아요 상태 저장소 (모든 페이지가 같은 상태를 공유)
// 메인에서 누른 좋아요가 다른 페이지에서도 그대로 보이도록 모듈 단위로 보관

let likedIds: LikeId[] = [];
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => likedIds;

function setLikedIds(next: LikeId[]) {
  likedIds = next;
  listeners.forEach((l) => l());
}

// ---------------------------------------------------------------------------

/**
 * 좋아요 기능 훅
 *
 * const { isLiked, toggleLike, getLikeCount } = useLikes();
 * isLiked(id)                 // 눌렀는지
 * toggleLike(id)              // 누르기 / 취소 (누를 때 "보관함에 추가되었습니다" 표시)
 * getLikeCount(id, "1.25K")   // 원래 좋아요 수 + 내가 누른 1 → "1,251"
 */
export function useLikes() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const isLiked = useCallback((id: LikeId) => ids.includes(id), [ids]);

  const toggleLike = useCallback((id: LikeId) => {
    const current = getSnapshot();
    const willLike = !current.includes(id);
    setLikedIds(willLike ? [...current, id] : current.filter((v) => v !== id));

    if (willLike) {
      toast("보관함에 추가되었습니다", {
        id: `like-${id}`, // 같은 항목을 연타해도 메시지가 쌓이지 않게
        icon: (
          <span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
            <Success />
          </span>
        ),
        className: "custom-copy-toast",
      });
    }
  }, []);

  const getLikeCount = useCallback(
    (id: LikeId, baseLikes: string | number) =>
      formatLikes(parseLikes(baseLikes) + (ids.includes(id) ? 1 : 0)),
    [ids]
  );

  return { likedIds: ids, isLiked, toggleLike, getLikeCount };
}
