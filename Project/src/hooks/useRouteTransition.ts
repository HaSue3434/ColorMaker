import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";

/**
 * 페이지 이동 시 fade out → 페이지 교체 → fade in
 * - 반환한 location 을 <Routes location={...}> 에 넘기면,
 *   주소가 바뀌어도 fade out 이 끝날 때까지 이전 페이지를 계속 보여줌
 *
 * const location = useRouteTransition("#center > .container");
 * <Routes location={location}>...</Routes>
 */
export default function useRouteTransition(target: string, { outDuration = 0.1, inDuration = 0.2 } = {}) {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const isFirst = useRef(true);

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

  useLayoutEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const tween = gsap.fromTo(
      target,
      { autoAlpha: 0, },
      { autoAlpha: 1, duration: inDuration, ease: "power2.out",},
    );
    return () => {
      tween.kill();
    };
  }, [displayLocation, target, inDuration]);

  return displayLocation;
}
