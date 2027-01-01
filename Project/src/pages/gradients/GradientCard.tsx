import { useEffect, useRef, useState, type CSSProperties } from "react";

import "../../styles/gradients/gradientCard.css";
import "../../styles/common/likeButton.css";

import ClickedHeart from "../../assets/icons/bigFillHeart.svg?react";
import NonClickedHt from "../../assets/icons/bigLineHeart.svg?react";

import GradientCustomDropdown from "./GradientCustomDropdown";
import { toGradientCss, type RecommendItem } from "../../utils/recommendGradient";

const TYPE_LABEL = { linear: "Linear", radial: "Radial", conic: "Conic" } as const;

interface Props {
  item: RecommendItem;
  liked: boolean;
  popKey: number;
  onLike: () => void;
  onSelect?: (item: RecommendItem) => void;
  /** 스크롤에 따라 fade in / out */
  reveal?: boolean;
  /** 나타날 때 지연 (같은 줄 카드가 순서대로 나타나게) */
  revealDelay?: number;
}


export default function GradientCard({ item: g, liked, popKey, onLike, onSelect, reveal = false, revealDelay = 0 }: Props) {

    const cardRef = useRef<HTMLDivElement>(null);

    const [visible, setVisible] = useState(!reveal);
    useEffect(() => {
        if (!reveal || !cardRef.current) return;
        const io = new IntersectionObserver(
          ([entry]) => setVisible(entry.isIntersecting),
          { threshold: 0.15 } // 카드가 15% 이상 보이면 나타남
        );
        io.observe(cardRef.current);
        return () => io.disconnect();
    }, [reveal]);

    return (
      <div className={`gradient-card${reveal ? " reveal" : ""}${visible ? " is-visible" : ""}`}
           ref={cardRef}
           style={reveal ? ({ "--reveal-delay": `${revealDelay}ms` } as CSSProperties) : undefined}
           >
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
              className={`like-btn like-button${liked ? " is-liked" : ""} btn`}
              role="button"
              tabIndex={0}
              aria-pressed={liked}
              aria-label={liked ? "좋아요 취소" : "좋아요"}
              onClick={onLike}
            >
              <span
                key={popKey}
                className={`like-icon${popKey ? " heart-pop" : ""}`}
                aria-hidden="true"
              >
                {liked ? <ClickedHeart /> : <NonClickedHt />}
              </span>
            </div>

            <GradientCustomDropdown item={g} onEdit={onSelect} />
          </div>
        </div>
      </div>
  );
}