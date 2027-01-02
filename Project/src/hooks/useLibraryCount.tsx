import { useEffect, useState } from "react";
import { fetchLibraryCount } from "../api/library";
import { useAuth } from "./useAuth";
import { useLikes } from "./useLikes";

export function useLibraryCount() {
  const { user } = useAuth();
  const { version } = useLikes();
  const [count, setCount] = useState(0);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetchLibraryCount(userId)
      .then((n) => {
        if (!cancelled) setCount(n);
      })
      .catch((err: unknown) => console.error("보관함 개수를 불러오지 못했습니다.", err));

    return () => {
      cancelled = true;
    };
  }, [userId, version]);

  return userId ? count : 0;
}