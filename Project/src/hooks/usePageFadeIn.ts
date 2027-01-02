import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { whenPageRevealed } from "../utils/pageLoaded";

/** 이미 한 번 fade in 했는지 (레이아웃이 다시 그려져도 또 숨기지 않도록) */
let hasPlayed = false;

export default function usePageFadeIn(rootRef: RefObject<HTMLElement | null>, targets: string) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || hasPlayed) return;
    let cancelled = false;

    const ctx = gsap.context(() => {
      // 그리기 전에 먼저 숨김
      gsap.set(targets, { autoAlpha: 0,});
    }, root);

    whenPageRevealed().then(() => {
      if (cancelled) return;
      hasPlayed = true;
      ctx.add(() => {
        gsap.to(targets, {
          autoAlpha: 1,
          duration: 0.2,
          ease: "power2.out",
        });
      });
    });

    return () => {
      cancelled = true;
      // 아직 시작 전이면 숨김 원상복구, 시작했으면 끝까지 보여줌
      if (!hasPlayed) ctx.revert();
    };
  }, [rootRef, targets]);
}
