import { useEffect, useState } from "react";
import { fetchLibraryCount } from "../api/library";
import { useAuth } from "./useAuth";
import { useLikes } from "./useLikes";

/**
 * 색상표 보관소에 보관된 팔레트 수 (사이드바 표시용)
 * - 로그인하지 않았으면 0
 * - 좋아요 / 좋아요 취소 / 색상 만들기 저장 시 다시 계산
 */
export function useLibraryCount() {
  const { user } = useAuth();
  const { version } = useLikes();
  const [count, setCount] = useState(0);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetchLibraryCount()
      .then((n) => {
        if (!cancelled) setCount(n);
      })
      .catch((err: unknown) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, [userId, version]);

  return userId ? count : 0;
}
