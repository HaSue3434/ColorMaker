import { useEffect, useState } from "react";
import { fetchTags } from "../api/tags";
import type { TagOption } from "../constants/tagOption";

type Tags = { category: TagOption[]; color: TagOption[] };
const EMPTY: Tags = { category: [], color: [] };

// 메모리에만 보관 (새로고침 / 탭 닫으면 사라짐)
let cached: Tags | null = null;
let inflight: Promise<Tags> | null = null;

/** 카테고리 + 색상 태그 (DB 기준, 페이지가 열려 있는 동안 한 번만 불러옴) */
export function useTags() {
  const [tags, setTags] = useState<Tags>(() => cached ?? EMPTY);

  useEffect(() => {
    if (cached) return;
    let cancelled = false;

    inflight ??= fetchTags()
      .then((fresh) => (cached = fresh))
      .finally(() => {
        inflight = null;
      });

    inflight
      .then((fresh) => !cancelled && setTags(fresh))
      .catch((err) => console.error("태그를 불러오지 못했습니다.", err));

    return () => {
      cancelled = true;
    };
  }, []);

  return tags;
}