import { useEffect, useState } from "react";
import LikeButton from "../../component/common/LikeButton";
import PaletteCard from "../../component/common/PaletteCard";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { notifyLibraryChanged, reloadLikes, useLikes } from "../../hooks/useLikes";
import { fetchLibrary, trashLibraryPalette, type LibraryEntry } from "../../api/library";
import { deleteCuratedPalette } from "../../api/palettes";
import { debugLoading, debugEmpty } from "../../utils/debugLoading";
import { useVirtualGrid } from "../../hooks/useVirtualGrid";
import Reveal from "../../component/common/Reveal";

import "../../common.css";
import "../../styles/main/styles.css";
import "../../styles/library/library.css";
import PaletteLoading from "../../component/common/PaletteLoading";
import LibraryEmpty from "./LibraryEmpty";

/** 보관소 열 개수 (palette_lab.css 의 repeat(3, ...) 와 같게) */
const getLibraryColumns = () => 3;

type Status = "idle" | "loading" | "success" | "error";

export default function LibraryPage() {
    const { user, isAdmin, loading: authLoading } = useAuth();
    const { version } = useLikes(); // 좋아요를 누르거나 취소하면 다시 불러옴
    const [entries, setEntries] = useState<LibraryEntry[]>([]);
    const [status, setStatus] = useState<Status>("idle");
    const userId = user?.id ?? null;

    // 화면에 그릴 목록 (가상 스크롤보다 먼저 있어야 함)
    const visibleEntries = userId && !debugEmpty ? entries : [];

    // 가상 스크롤: 보이는 줄만 그림
    const {
        wrapRef: libraryWrapRef,
        gridRef: libraryGridRef,
        cols: libraryCols,
        start: libraryStart,
        end: libraryEnd,
        topSpace: libraryTopSpace,
        bottomSpace: libraryBottomSpace,
    } = useVirtualGrid(visibleEntries.length, getLibraryColumns);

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
          console.error("보관함을 불러오지 못했습니다.", err); // 화면엔 안 보이고 콘솔에만
          setStatus("error");
        });

      return () => {
        cancelled = true;
      };
    }, [userId, version]);

    // 팔레트 삭제 → 휴지통으로 이동 (보관소 / 사이드바 개수 / 좋아요 상태 갱신)
    const handleDelete = async (entry: LibraryEntry) => {
      if (!userId) return;
      const removeFromMain = isAdmin && entry.kind === "curated";
      if (
        removeFromMain &&
        !window.confirm(`"${entry.palette.paletteName}" 팔레트를 메인 페이지에서도 완전히 삭제합니다.\n모든 사용자의 보관함에서도 사라집니다. 삭제할까요?`)
      ) {
        return;
      }
      try {
        if (removeFromMain) await deleteCuratedPalette(entry.palette.id);
        else await trashLibraryPalette(entry.palette.id, userId);
        setEntries((prev) => prev.filter((e) => e.palette.id !== entry.palette.id));
        await reloadLikes();
        notifyLibraryChanged();
        toast.success("팔레트가 삭제되었습니다");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "삭제하지 못했습니다.");
      }
    };

    // 처음 불러오는 중인지 (다시 불러올 때는 기존 카드를 그대로 보여줌)
    const firstLoad = Boolean(userId) && status === "idle";
    const isLoading = !debugEmpty && (debugLoading || authLoading || firstLoad);

    const isEmpty = debugEmpty || (!isLoading && Boolean(userId) && status === "success" && entries.length === 0);

    const statusMessage = isLoading || isEmpty
      ? null
      : !userId
      ? "로그인하면 색상표 보관소를 볼 수 있습니다."
      : null;

    return (
      <div className="main-container library-page">
        <div className="wrap">
            <div className="palette-lab">
              {statusMessage && <p className="palette-status">{statusMessage}</p>}

              {isEmpty ? (
                <LibraryEmpty />
              ) : isLoading ? (
                <div className="palette-explore loading-explore">
                  <PaletteLoading />
                </div>
              ) : (
                <div className="palette-virtual" ref={libraryWrapRef}>
                  {/* 위쪽 빈 공간 (안 그린 줄들) */}
                  <div style={{ height: libraryTopSpace }} aria-hidden="true" />

                  <div className="palette-explore" ref={libraryGridRef}>
                    {visibleEntries.slice(libraryStart, libraryEnd).map((entry, i) => (
                      <Reveal
                        key={entry.id}
                        delay={((libraryStart + i) % libraryCols) * 70}
                      >
                        <PaletteCard
                          item={entry.palette}
                          likeId={isAdmin || entry.source === "liked" ? entry.likeId : undefined}
                          onDelete={() => handleDelete(entry)}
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
                      </Reveal>
                    ))}
                  </div>

                  {/* 아래쪽 빈 공간 */}
                  <div style={{ height: libraryBottomSpace }} aria-hidden="true" />
                </div>
              )}
            </div>
        </div>
      </div>
    );
}