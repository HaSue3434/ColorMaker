import { useState, type KeyboardEvent, type MouseEvent } from "react";
import "../../styles/common/likeButton.css";

import ClickedHeart from "../../assets/Icons/clicked_ht.svg?react";
import NonClickedHt from "../../assets/Icons/non_clicked_ht.svg?react";

import { useLikes } from "../../hooks/useLikes";
import type { LikeId } from "../../utils/Likes";

interface LikeButtonProps {
  /** 좋아요 대상 id (같은 id면 모든 페이지에서 상태 공유) */
  id: LikeId;
  /** 원래 좋아요 수 ("1.25K", "960", 960 등) */
  likes: string | number;
  /** 페이지별 스타일용 클래스 (예: "custom btn foot-box") */
  className?: string;
}

/**
 * 좋아요 버튼
 * - 누르면 하트가 채워지며 통 튀어오르는 모션 + 숫자 +1 + "보관함에 추가되었습니다"
 * - 한 번 더 누르면 원래대로 (숫자 -1), 취소할 때도 같은 모션
 *
 * <LikeButton id={item.id} likes={item.likes} className="custom btn foot-box" />
 */
export default function LikeButton({ id, likes, className = "" }: LikeButtonProps) {
  const { isLiked, toggleLike, getLikeCount } = useLikes();
  const liked = isLiked(id);
  // 누를 때마다 1씩 증가 → 아이콘을 새로 그려 애니메이션을 처음부터 다시 실행
  // (0이면 아직 누르지 않은 상태라 애니메이션 없음)
  const [animKey, setAnimKey] = useState(0);

  const toggle = () => {
    // 로그인 안 함 등으로 막히면 애니메이션도 하지 않음
    if (toggleLike(id, likes)) setAnimKey((k) => k + 1);
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation(); // 카드 클릭 등 부모 이벤트로 퍼지지 않게
    toggle();
  };
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    }
  };

  return (
    <div
      className={`like-btn${liked ? " is-liked" : ""}${animKey > 0 ? " is-animating" : ""}${className ? ` ${className}` : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={liked}
      aria-label={liked ? "좋아요 취소" : "좋아요"}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {/* 누를 때마다(좋아요/취소 모두) pop 애니메이션 실행
          like-icon::after 가 하트 뒤에서 색이 은은하게 퍼지는 효과 */}
      <span className="like-icon" aria-hidden="true" key={animKey}>
        {liked ? <ClickedHeart /> : <NonClickedHt />}
      </span>
      <p className="count">{getLikeCount(id, likes)}</p>
    </div>
  );
}
