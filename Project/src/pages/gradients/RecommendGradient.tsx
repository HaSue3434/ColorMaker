import { useEffect, useState } from "react";
import "../../styles/gradients/recommendGradient.css";

import GradientCard from "./GradientCard";
import type { RecommendItem } from "../../utils/recommendGradient";
import { fetchGradients } from "../../api/gradients";
import { useGradientLikes } from "../../hooks/useGradientLikes";

interface Props {
  onSelect?: (item: RecommendItem) => void;
}

export default function RecommendGradient({ onSelect }: Props) {
  const [items, setItems] = useState<RecommendItem[]>([]);
  const { isLiked, popKey, toggleLike } = useGradientLikes();

  useEffect(() => {
    let cancelled = false;
    fetchGradients("recommend")
      .then((data) => !cancelled && setItems(data))
      .catch((err) => console.error("그라데이션을 불러오지 못했습니다.", err));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="recommend-gradients gradient-section">
      <div className="recommend-header">
        <p className="recomm-title">Recommend Gradients</p>
        <p className="recomm-sub">Click to edit</p>
      </div>

      <div className="gradient-list">
        {items.map((g) => (
          <GradientCard
            key={g.id}
            item={g}
            liked={isLiked(g.id)}
            popKey={popKey(g.id)}
            onLike={() => toggleLike(g.id)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}