import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import "../../styles/gradients/recommendGradient.css";
import "../../styles/common/likeButton.css";

import ClickedHeart from "../../assets/icons/bigFillHeart.svg?react";
import NonClickedHt from "../../assets/icons/bigLineHeart.svg?react";

import GradientCustomDropdown from "./GradientCustomDropdown";
import { toGradientCss, type RecommendItem } from "../../utils/recommendGradient";
import { fetchGradients, fetchLikedGradientIds, setGradientLike } from "../../api/gradients";
import { useAuth } from "../../hooks/useAuth";

const TYPE_LABEL = { linear: "Linear", radial: "Radial", conic: "Conic" } as const;

interface Props {
  /** 카드 클릭 / "그라데이션 편집" → 위 에디터에 적용 */
  onSelect?: (item: RecommendItem) => void;
}

export default function RecommendGradient({ onSelect }: Props) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [items, setItems] = useState<RecommendItem[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [popKeys, setPopKeys] = useState<Record<string, number>>({});
  const pending = useRef(new Set<string>()); // 저장 중인 건 연속 클릭 막기

  // 그라데이션 목록
  useEffect(() => {
    let cancelled = false;
    fetchGradients()
      .then((data) => !cancelled && setItems(data))
      .catch((err) => console.error("그라데이션을 불러오지 못했습니다.", err));
    return () => {
      cancelled = true;
    };
  }, []);

  // 내가 누른 좋아요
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
    // 화면 먼저 바꾸고
    setLikedIds((prev) => (willLike ? [...prev, id] : prev.filter((x) => x !== id)));
    setPopKeys((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));

    try {
      await setGradientLike(userId, id, willLike);
    } catch (err) {
      // 실패하면 되돌림
      setLikedIds((prev) => (willLike ? prev.filter((x) => x !== id) : [...prev, id]));
      toast.error(err instanceof Error ? err.message : "좋아요를 저장하지 못했습니다.");
    } finally {
      pending.current.delete(id);
    }
  };

  return (
    <div className="recommend-gradients">
      <div className="recommend-header">
        <p className="recomm-title">Recommend Gradients</p>
        <p className="recomm-sub">Click to edit</p>
      </div>

      <div className="gradient-list">
        {items.map((g) => {
          const isLiked = liked.includes(g.id);
          return (
            <div key={g.id} className="gradient-card">
              <div className="gradient-frame" onClick={() => onSelect?.(g)}>
                <div className="gradient" style={{ background: toGradientCss(g) }}></div>
              </div>

              <div className="card-footer">
                <div className="gradient-infor">
                  <div className="gradient-name">
                    <p className="name">{g.name}</p>
                  </div>
                  <div className="gradient-attribute">
                    <div className="type"><p>{TYPE_LABEL[g.type]}</p></div>
                    <div className="colors">
                      {g.colors.map((c, i) => (
                        <div key={i} className={`color color${i + 1}`} style={{ background: c }}></div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="btn-group">
                  <div
                    className={`like-btn like-button${isLiked ? " is-liked" : ""} btn`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isLiked}
                    aria-label={isLiked ? "좋아요 취소" : "좋아요"}
                    onClick={() => toggleLike(g.id)}
                  >
                    <span
                      key={popKeys[g.id] ?? 0}
                      className={`like-icon${popKeys[g.id] ? " heart-pop" : ""}`}
                      aria-hidden="true"
                    >
                      {isLiked ? <ClickedHeart /> : <NonClickedHt />}
                    </span>
                  </div>

                  <GradientCustomDropdown item={g} onEdit={onSelect} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}