import { useCallback, useEffect, useRef, useState } from "react";

export type PresencePhase = "closed" | "open" | "closing";

/** 요소에 걸린 transition / animation 시간(ms) 중 가장 긴 값 */
function longestMotionMs(el: HTMLElement | null) {
  if (!el) return 0;
  const cs = getComputedStyle(el);
  const toMs = (v: string) =>
    v.split(",").map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 1 : 1000) || 0);
  const total = (durations: string, delays: string) => {
    const d = toMs(durations);
    const dl = toMs(delays);
    return Math.max(0, ...d.map((x, i) => x + (dl[i % dl.length] ?? 0)));
  };
  return Math.max(
    total(cs.transitionDuration, cs.transitionDelay),
    total(cs.animationDuration, cs.animationDelay)
  );
}

/**
 * 열릴 때만 요소를 만들고, 닫히면 요소를 없애는 훅 (애니메이션 지원)
 *
 * const { ref, isMounted, isVisible, dataState, open, close, toggle } = useAnimatedPresence<HTMLDivElement>();
 *
 * {isMounted && (
 *   <div ref={ref} className={`box${isVisible ? " is-open" : ""}`} data-state={dataState}>
 * )}
 *
 * - 요소가 생긴 바로 다음 프레임에 isVisible = true (.is-open) → 나타나는 transition / @keyframes 가능
 * - 닫을 때 isVisible = false, dataState = "closing" → CSS 의 transition / animation 이 끝나면 요소 제거
 *   (애니메이션이 없으면 바로 제거)
 */
export function useAnimatedPresence<T extends HTMLElement = HTMLDivElement>() {
  const [phase, setPhase] = useState<PresencePhase>("closed");
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<T>(null);
  const phaseRef = useRef<PresencePhase>("closed");
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearPending = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    frameRef.current = null;
    timerRef.current = null;
  }, []);

  const updatePhase = useCallback((next: PresencePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const open = useCallback(() => {
    if (phaseRef.current === "open") return;
    clearPending();
    updatePhase("open");
    // 요소가 그려진 다음 프레임에 .is-open → 나타나는 transition 이 동작
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => setIsVisible(true));
    });
  }, [clearPending, updatePhase]);

  const close = useCallback(() => {
    if (phaseRef.current !== "open") return;
    clearPending();
    setIsVisible(false);
    updatePhase("closing");
    // .is-open 이 빠진 상태의 transition / animation 시간만큼 기다렸다가 제거
    frameRef.current = requestAnimationFrame(() => {
      const ms = longestMotionMs(ref.current);
      if (ms <= 0) updatePhase("closed");
      else timerRef.current = window.setTimeout(() => updatePhase("closed"), ms + 20);
    });
  }, [clearPending, updatePhase]);

  const toggle = useCallback(() => {
    if (phaseRef.current === "open") close();
    else open();
  }, [open, close]);

  // 화면을 벗어날 때 예약된 작업 정리
  useEffect(() => clearPending, [clearPending]);

  return {
    ref,
    /** 열린 상태인지 (닫히는 중이면 false) */
    isOpen: phase === "open",
    /** 요소를 그려야 하는지 (닫히는 애니메이션 중에도 true) */
    isMounted: phase !== "closed",
    /** .is-open 을 붙일지 */
    isVisible,
    /** data-state 값: opening → open → closing */
    dataState: phase === "closing" ? "closing" : isVisible ? "open" : "opening",
    open,
    close,
    toggle,
  };
}