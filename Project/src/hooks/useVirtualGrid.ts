import { useEffect, useRef, useState } from "react";

const ESTIMATED_ROW = 240; // 실제 높이를 재기 전 임시 줄 높이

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

/**
 * 그리드 가상 스크롤 (화면에 보이는 줄 + 위아래 여유 줄만 그림)
 * - 카드 높이가 모두 같아야 함
 * - getColumns: 지금 화면의 열 개수 (CSS 브레이크포인트와 같게, 컴포넌트 밖에 선언한 함수로 넘기기)
 */
export function useVirtualGrid(count: number, getColumns: () => number, overscan = 2) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [rowH, setRowH] = useState(ESTIMATED_ROW);
  const [layout, setLayout] = useState(() => ({ cols: getColumns(), gap: 20, start: 0, end: 4 }));

  // 스크롤 / 화면 크기 바뀔 때 → 보이는 줄 계산
  useEffect(() => {
    let frame = 0;
    const scroller = getScrollParent(wrapRef.current);
    const target: HTMLElement | Window = scroller ?? window;

    const update = () => {
      frame = 0;
      const wrap = wrapRef.current;
      if (!wrap) return;

      const cols = getColumns();
      const gap = gridRef.current ? parseFloat(getComputedStyle(gridRef.current).rowGap) || 0 : 20;
      const step = rowH + gap;

      const viewTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const viewHeight = scroller ? scroller.clientHeight : window.innerHeight;
      const from = viewTop - wrap.getBoundingClientRect().top;
      const to = from + viewHeight;
      const start = Math.max(0, Math.floor(from / step) - overscan);
      const end = Math.max(start + 1, Math.ceil(to / step) + overscan);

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
  }, [rowH, count, getColumns, overscan]);

  // 실제 카드 한 줄 높이 재기 (화면 크기가 바뀌면 카드 높이도 바뀜)
  const hasItems = count > 0;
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

  const { cols, gap, start, end } = layout;
  const totalRows = Math.ceil(count / cols);
  const s = Math.min(start, totalRows);
  const e = Math.min(end, totalRows);
  const step = rowH + gap;

  return {
    wrapRef,
    gridRef,
    cols,
    /** 그릴 항목 범위: items.slice(start, end) */
    start: s * cols,
    end: Math.min(count, e * cols),
    /** 위 / 아래 빈 공간 높이 */
    topSpace: s * step,
    bottomSpace: Math.max(0, (totalRows - e) * step),
  };
}