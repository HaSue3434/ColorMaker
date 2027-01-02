import { useEffect, useRef, useState } from "react";
import "../../styles/gradients/readyToGradient.css";

import GradientCard from "./GradientCard";
import type { RecommendItem } from "../../utils/recommendGradient";
import { fetchGradients } from "../../api/gradients";
import { useGradientLikes } from "../../hooks/useGradientLikes";

const OVERSCAN = 2;        // 화면 위아래로 미리 그려 둘 줄 수
const ESTIMATED_ROW = 240; // 실제 높이를 재기 전 임시 줄 높이

/** 화면 너비 → 열 개수 (gradientCard.css 브레이크포인트와 같게) */
function getColumnCount() {
  if (window.matchMedia("(max-width: 640px)").matches) return 1;
  if (window.matchMedia("(max-width: 1024px)").matches) return 2;
  if (window.matchMedia("(max-width: 1280px)").matches) return 3;
  return 4;
}

/** 실제로 스크롤되는 부모 요소 찾기 (없으면 null → window) */
function getScrollParent(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return null;
}

interface Props {
  onSelect?: (item: RecommendItem) => void;
}

export default function ReadyToGradient({ onSelect }: Props) {
  const [items, setItems] = useState<RecommendItem[]>([]);
  const { isLiked, popKey, toggleLike } = useGradientLikes();

  const wrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [rowH, setRowH] = useState(ESTIMATED_ROW);
  const [layout, setLayout] = useState({ cols: getColumnCount(), gap: 32, start: 0, end: 4 });

  // 데이터
  useEffect(() => {
    let cancelled = false;
    fetchGradients("ready")
      .then((data) => !cancelled && setItems(data))
      .catch((err) => console.error("그라데이션을 불러오지 못했습니다.", err));
    return () => {
      cancelled = true;
    };
  }, []);

  // 스크롤 / 화면 크기 바뀔 때 → 보이는 줄 계산
  useEffect(() => {
    let frame = 0;
    const scroller = getScrollParent(wrapRef.current); // 이 프로젝트에선 #center > .container
    const target: HTMLElement | Window = scroller ?? window;

    const update = () => {
      frame = 0;
      const wrap = wrapRef.current;
      if (!wrap) return;

      const cols = getColumnCount();
      const gap = gridRef.current ? parseFloat(getComputedStyle(gridRef.current).rowGap) || 0 : 32;
      const step = rowH + gap;

      // 스크롤 영역에서 보이는 부분 기준
      const viewTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const viewHeight = scroller ? scroller.clientHeight : window.innerHeight;

      const from = viewTop - wrap.getBoundingClientRect().top; // 목록 맨 위에서 얼마나 내려왔는지
      const to = from + viewHeight;
      const start = Math.max(0, Math.floor(from / step) - OVERSCAN);
      const end = Math.max(start + 1, Math.ceil(to / step) + OVERSCAN);

      setLayout((prev) =>
        prev.cols === cols && prev.gap === gap && prev.start === start && prev.end === end
          ? prev
          : { cols, gap, start, end }
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [rowH, items.length]);

  // 실제 카드 한 줄 높이 재기 (화면 크기가 바뀌면 카드 높이도 바뀜)
  const hasItems = items.length > 0;
  useEffect(() => {
    const first = gridRef.current?.firstElementChild;
    if (!first) return;
    const ro = new ResizeObserver(() => {
      const h = first.getBoundingClientRect().height;
      if (h > 0) setRowH(h);
    });
    ro.observe(first);
    return () => ro.disconnect();
  }, [hasItems, layout.start, layout.cols]);

  // 보이는 줄만 잘라내기
  const { cols, gap, start, end } = layout;
  const totalRows = Math.ceil(items.length / cols);
  const s = Math.min(start, totalRows);
  const e = Math.min(end, totalRows);
  const step = rowH + gap;
  const visible = items.slice(s * cols, e * cols);

  return (
    <div className="ready-to-gradient">
      <div className="ready-head">
        <h2 className="ready-title">Ready-to-Use Gradients</h2>
        <p className="ready-sub">Here are some gradients you can use right away!</p>
      </div>

      <div className="gradient-virtual" ref={wrapRef}>
        {/* 위쪽 빈 공간 (안 그린 줄들) */}
        <div style={{ height: s * step }} aria-hidden="true" />

        <div className="gradient-list" ref={gridRef}>
            {visible.map((g, i) => (
              <GradientCard
                key={g.id}
                item={g}
                liked={isLiked(g.id)}
                popKey={popKey(g.id)}
                onLike={() => toggleLike(g.id)}
                onSelect={onSelect}
                reveal
                revealDelay={((s * cols + i) % cols) * 70}   // 같은 줄에서 왼쪽부터 0, 70, 140, 210ms
              />
            ))}
        </div>

        {/* 아래쪽 빈 공간 */}
        <div style={{ height: Math.max(0, (totalRows - e) * step) }} aria-hidden="true" />
      </div>
    </div>
  );
}