import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import "../../styles/common/card_dropdown.css";

interface DropdownProps {
  /** 버튼 안에 들어갈 내용 (아이콘 / 글자) */
  trigger: ReactNode;
  /** 드롭다운 안에 들어갈 내용 (안의 요소를 누르면 드롭다운이 닫힘) */
  children: ReactNode;
  /** 버튼 클래스 (예: "custom btn foot-box") */
  triggerClassName?: string;
  /** 드롭다운 클래스 (기본 "custom-dropdown") */
  menuClassName?: string;
  /** 버튼 + 드롭다운을 감싸는 요소 클래스 (위치 기준) */
  className?: string;
  /** 스크린리더용 버튼 이름 */
  label?: string;
}

type Phase = "closed" | "open" | "closing";

/** 요소에 걸린 transition / animation 시간(ms) 중 가장 긴 값 */
function longestMotionMs(el: HTMLElement | null) {
  if (!el) return 0;
  const cs = getComputedStyle(el);
  const toMs = (v: string) => v.split(",").map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 1 : 1000) || 0);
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
 * 공통 드롭다운
 * - 닫혀 있을 때는 드롭다운 요소가 아예 없음 → 버튼을 누르면 새로 생김
 * - 드롭다운 안의 요소를 누르거나, 바깥을 누르거나, Esc 를 누르면 닫힘
 *
 * 애니메이션
 *   - 나타날 때: 생기는 순간 .custom-dropdown, 바로 다음 프레임에 .is-open 이 붙음
 *       → transition (.custom-dropdown → .custom-dropdown.is-open) 또는 @keyframes 사용
 *   - 사라질 때(선택): .is-open 이 빠지고 data-state="closing" 이 된 뒤,
 *       CSS 에 걸어 둔 transition / animation 이 끝나면 요소가 사라짐 (없으면 바로 사라짐)
 *
 * <Dropdown trigger={<CustomPalette />} triggerClassName="custom btn foot-box">
 *   <button>편집하기</button>
 * </Dropdown>
 */
export default function Dropdown({
  trigger,
  children,
  triggerClassName = "",
  menuClassName = "custom-dropdown",
  className = "",
  label = "메뉴 열기",
}: DropdownProps) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [visible, setVisible] = useState(false); // .is-open 클래스
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearPending = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    frameRef.current = null;
    timerRef.current = null;
  };

  const open = () => {
    clearPending();
    setPhase("open");
    // 요소가 그려진 다음 프레임에 .is-open → 나타나는 transition 이 동작
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => setVisible(true));
    });
  };

  const close = () => {
    clearPending();
    setVisible(false);
    setPhase("closing");
    // .is-open 이 빠진 상태의 transition / animation 시간만큼 기다렸다가 제거
    frameRef.current = requestAnimationFrame(() => {
      const ms = longestMotionMs(menuRef.current);
      if (ms <= 0) {
        setPhase("closed");
      } else {
        timerRef.current = window.setTimeout(() => setPhase("closed"), ms + 20);
      }
    });
  };

  const isOpen = phase === "open";
  const toggle = () => (isOpen ? close() : open());

  // 열려 있을 때만: 바깥 클릭 / Esc 로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close();
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
    // close 는 매 렌더 새로 만들어지지만 동작은 같음
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // 화면을 벗어날 때 예약된 작업 정리
  useEffect(() => clearPending, []);

  // 카드 선택 등 부모의 클릭 동작이 같이 실행되지 않도록 막음
  const handleTriggerClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    toggle();
  };
  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    }
  };
  // 드롭다운 안의 요소를 누르면 그 요소의 동작이 실행된 뒤 닫힘
  const handleMenuClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    close();
  };

  return (
    <div
      ref={wrapRef}
      className={`dropdown-wrap${isOpen ? " is-open" : ""}${className ? ` ${className}` : ""}`}
    >
      <div
        className={triggerClassName}
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      >
        {trigger}
      </div>

      {phase !== "closed" && (
        <div
          ref={menuRef}
          className={`${menuClassName}${visible ? " is-open" : ""}`}
          data-state={phase === "closing" ? "closing" : visible ? "open" : "opening"}
          role="menu"
          inert={phase === "closing"}
          onClick={handleMenuClick}
        >
          {children}
        </div>
      )}
    </div>
  );
}
