import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "./useAuth";
import { fetchLikedGradientIds, setGradientLike } from "../api/gradients";

/** 그라데이션 좋아요 (DB 저장, 숫자는 화면에 안 보여줌) */
export function useGradientLikes() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [popKeys, setPopKeys] = useState<Record<string, number>>({});
  const pending = useRef(new Set<string>());

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchLikedGradientIds(userId)
      .then((ids) => !cancelled && setLikedIds(ids))
      .catch((err) => console.error("좋아요 목록을 불러오지 못했습니다.", err));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // 로그아웃 상태면 전부 안 누른 것으로
  const liked = userId ? likedIds : [];

  const toggleLike = async (id: string) => {
    if (!userId) {
      toast.error("로그인이 필요합니다.");
      return;
    }
    if (pending.current.has(id)) return;
    pending.current.add(id);

    const willLike = !liked.includes(id);
    setLikedIds((prev) => (willLike ? [...prev, id] : prev.filter((x) => x !== id)));
    setPopKeys((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));

    try {
      await setGradientLike(userId, id, willLike);
    } catch (err) {
      setLikedIds((prev) => (willLike ? prev.filter((x) => x !== id) : [...prev, id]));
      toast.error(err instanceof Error ? err.message : "좋아요를 저장하지 못했습니다.");
    } finally {
      pending.current.delete(id);
    }
  };

  return {
    isLiked: (id: string) => liked.includes(id),
    popKey: (id: string) => popKeys[id] ?? 0,
    toggleLike,
  };
}