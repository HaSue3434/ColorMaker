import { useEffect, useState } from "react";
import LikeButton from "../common/LikeButton";
import PaletteCard from "../common/paletteCard";
import { useAuth } from "../../hooks/useAuth";
import { useLikes } from "../../hooks/useLikes";
import { fetchLibrary, type LibraryEntry } from "../../api/library";

import "../../common.css";
import "../../styles/main/styles.css";
import "../../styles/common/palette_lab.css";
import "../../styles/main/media/media_style.css";
import "../../styles/library/library.css";

type Status = "idle" | "loading" | "success" | "error";

/**
 * 색상표 보관소
 * - 어드민: 모든 카드에 좋아요 버튼
 * - 사용자: 좋아요로 추가한 카드 → 좋아요 버튼 / 색상 만들기에서 직접 추가한 카드 → "내 팔레트"
 */
export default function LibraryPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { version } = useLikes(); // 좋아요를 누르거나 취소하면 다시 불러옴

  const [entries, setEntries] = useState<LibraryEntry[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetchLibrary(userId)
      .then((items) => {
        if (cancelled) return;
        setEntries(items);
        setStatus("success");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "알 수 없는 오류");
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [userId, version]);

  // 처음 불러오는 중인지 (다시 불러올 때는 기존 카드를 그대로 보여줌)
  const firstLoad = Boolean(userId) && status === "idle";

  const statusMessage = authLoading || firstLoad
    ? "보관함을 불러오는 중입니다…"
    : !userId
    ? "로그인하면 색상표 보관소를 볼 수 있습니다."
    : status === "error"
    ? `보관함을 불러오지 못했습니다. (${error})`
    : entries.length === 0
    ? "아직 보관한 팔레트가 없습니다."
    : null;

  const visibleEntries = userId ? entries : [];

  return (
    <div className="main-container library-page">
      <div className="wrap">
        <div className="palette-lab">
          <div className="curated">
            <p className="eyebrow">My Library</p>
            <h3 className="main-txt">색상표 보관소</h3>
            <p className="sub-txt">좋아요한 팔레트와 직접 만든 팔레트를 모아 볼 수 있어요.</p>
          </div>

          {statusMessage && <p className="palette-status">{statusMessage}</p>}

          <div className="palette-explore">
            {visibleEntries.map((entry) => (
              <PaletteCard
                key={entry.id}
                item={entry.palette}
                likeId={isAdmin || entry.source === "liked" ? entry.likeId : undefined}
                badge={
                  isAdmin || entry.source === "liked" ? (
                    <LikeButton
                      id={entry.likeId}
                      likes={entry.palette.likes}
                      className="custom btn foot-box"
                    />
                  ) : (
                    <div className="custom btn foot-box my-palette">
                      <p className="my-palette-txt">내 팔레트</p>
                    </div>
                  )
                }
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
