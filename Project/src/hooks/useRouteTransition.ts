import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";

export default function useRouteTransition(target: string, { outDuration = 0.1, inDuration = 0.2 } = {}) {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const isFirst = useRef(true);

  // 같은 페이지(pathname)에서 검색 조건만 바뀜 → 바로 교체 (fade 없음)
  if (location.key !== displayLocation.key && location.pathname === displayLocation.pathname) {
    setDisplayLocation(location);
  }

  useEffect(() => {
    if (location.key === displayLocation.key) return;
    const tween = gsap.to(target, {
      autoAlpha: 0,
      duration: outDuration,
      ease: "power1.in",
      onComplete: () => setDisplayLocation(location),
    });
    return () => {
      tween.kill();
    };
  }, [location, displayLocation, target, outDuration]);

  // 페이지(pathname)가 바뀌었을 때만 fade in + 맨 위로
  useLayoutEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const tween = gsap.fromTo(
      target,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: inDuration, ease: "power2.out" },
    );
    return () => {
      tween.kill();
    };
  }, [displayLocation.pathname, target, inDuration]);

  return displayLocation;
}