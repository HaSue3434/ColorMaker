import { useCallback, useRef, type PointerEvent } from "react";

/**
 * 요소 위에서 마우스/터치로 드래그할 때 위치를 0~1 비율로 알려주는 훅.
 * 캔버스, 슬라이더에서 공통으로 사용.
 */
export function usePointerDrag<T extends HTMLElement = HTMLDivElement>(
  onMove: (x: number, y: number) => void,
  onStart?: () => void
) {
  const ref = useRef<T>(null);
  const draggingRef = useRef(false);

  const report = useCallback(
    (e: PointerEvent<T>) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      onMove(x, y);
    },
    [onMove]
  );

  const onPointerDown = (e: PointerEvent<T>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    onStart?.();
    report(e);
  };

  const onPointerMove = (e: PointerEvent<T>) => {
    if (draggingRef.current) report(e);
  };

  const stop = (e: PointerEvent<T>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return {
    ref,
    onPointerDown,
    onPointerMove,
    onPointerUp: stop,
    onPointerCancel: stop,
  };
}
