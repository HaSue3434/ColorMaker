import { useCallback, useEffect, useState } from "react";
import { fetchCuratedPalettes, type PaletteItem } from "../api/palettes";

type Status = "loading" | "success" | "error";

/** 팔레트 모음 불러오기 (로딩 / 오류 상태 포함) */
export function useCuratedPalettes() {
  const [palettes, setPalettes] = useState<PaletteItem[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false; // 화면을 벗어난 뒤 응답이 오면 무시

    fetchCuratedPalettes()
      .then((items) => {
        if (cancelled) return;
        setPalettes(items);
        setStatus("success");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("팔레트를 불러오지 못했습니다.", err);
        // Supabase 오류는 Error 가 아닌 { message } 객체라 message 를 직접 꺼냄
        const message =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: unknown }).message)
            : "알 수 없는 오류";
        setError(message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /** 화면에서 팔레트 하나 빼기 (어드민이 삭제했을 때) */
  const removePalette = useCallback((id: PaletteItem["id"]) => {
    setPalettes((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { palettes, status, error, removePalette };
}
