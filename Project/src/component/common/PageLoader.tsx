import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { revealPage, whenPageLoaded } from "../../utils/pageLoaded";
import "../../styles/common/pageLoader.css";

/* ── 설정 ─────────────────────────────────────────────── */
/** 로딩이 빨리 끝나도 최소한 이만큼은 보여줌 (ms) — 번쩍하고 사라지는 것 방지 */
const MIN_SHOW_MS = 300;
/** 사라지는 시간 (초) */
const FADE_OUT = 0.1;
export default function PageLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let tween: gsap.core.Tween | undefined;
    let cancelled = false;
    const minShow = new Promise((r) => setTimeout(r, MIN_SHOW_MS));

    // 로딩 중엔 뒤 페이지 스크롤 막기
    document.body.style.overflow = "hidden";

    Promise.all([whenPageLoaded(), minShow]).then(() => {
      if (cancelled || !rootRef.current) return;
      revealPage(); // 뒤 페이지 fade in 시작
      tween = gsap.to(rootRef.current, {
        autoAlpha: 0,
        duration: FADE_OUT,
        ease: "power2.inOut",
        onComplete: () => {
          document.body.style.overflow = "";
          setVisible(false); // 요소 자체 제거
        },
      });
    });

    return () => {
      cancelled = true;
      tween?.kill();
      document.body.style.overflow = "";
    };
  }, []);

  if (!visible) return null;

  return (
    <div ref={rootRef} className="page-loader" role="status" aria-label="로딩 중">
        {/* ───── 디자인 영역: 여기부터 자유롭게 바꾸세요 ───── */}
        <div className="page-loader-inner">
            
            
            <div className="page-loader-dots">
              <span />
              <span />
              <span />
            </div>
        </div>
        {/* ───── 디자인 영역 끝 ───── */}
    </div>
  );
}
