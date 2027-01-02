import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { gsap } from "gsap";
import GoogleLogin from "./GoogleLogin";

import "../../common.css";
import "../../styles/sidebar/sidebar.css";
import LogoMark from "./LogoMark";
import SideTab from "../../assets/icons/sideTab.svg?react";

import Books from "../../assets/icons/books.svg?react";
import Fire from "../../assets/icons/fire.svg?react";
import Gradient from "../../assets/icons/substract.svg?react";
import ImgEdit from "../../assets/icons/img_edit.svg?react";
import PalettePlus from "../../assets/icons/palttePlus.svg?react";

import { useLibraryCount } from "../../hooks/useLibraryCount";

const STORAGE_KEY = "colormaker:sidebar-collapsed";
const SYMBOL = 30;      // 접혔을 때 심볼 크기
const COLLAPSED_W = 70; // 접혔을 때 사이드바 너비
const ITEM = 35;        // 접혔을 때 탭·버튼·프로필 크기
const FADE = 0.08;      // 글자 사라지는 시간
const MOVE = 0.25;      // 너비가 변하는 시간
const EASE = "power2.inOut";
const OPEN_EASE = "power3.out"; // 펼칠 때: 처음에 빠르게 넓어짐

// 접으면 사라지는 글자들
const TEXTS = [
  ".tab-txt",
  ".side-tab .right",
  ".side-header .tab",
  ".footer .user-nickname",
  ".footer .logout-btn",
  ".footer .is-google",
].join(", ");

export default function Sidebar() {
  const { pathname } = useLocation();
  const libraryCount = useLibraryCount(); // 색상표 보관소에 보관된 팔레트 수
  const isLibrary = pathname === "/library";
  const isTrend = pathname === "/";
  const isGradient = pathname === "/gradients";
  const isEdit = pathname === "/edit";

  // 저장해 둔 값으로 시작 (새로고침해도 유지)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === "1");
  const asideRef = useRef<HTMLElement>(null);
  const openWidth = useRef(0);             // 펼친 상태 너비 (다시 펼칠 때 사용)
  const prevCollapsed = useRef(collapsed); // 직전 상태
  const mounted = useRef(false);           // 처음 그리는 중인지

  // 접고 펼 때마다 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
  }, [collapsed]);
  const collapsedRef = useRef(collapsed);
    useEffect(() => {
      collapsedRef.current = collapsed;
    }, [collapsed]);
    
    useEffect(() => {
      const footer = asideRef.current?.querySelector(".footer .user-info");
      if (!footer) return;
    
      const applyCollapsedFooter = () => {
        if (!collapsedRef.current) return;
        const q = gsap.utils.selector(footer);
        gsap.set(q(".user-nickname, .logout-btn, .is-google"), { autoAlpha: 0, display: "none" });
        gsap.set(q(".profile"), { width: ITEM, height: ITEM, transition: "none" });
        gsap.set(footer, { paddingLeft: (COLLAPSED_W - ITEM) / 2, paddingRight: 0, transition: "none" });
      };
  
      const observer = new MutationObserver(applyCollapsedFooter);
      observer.observe(footer, { childList: true, subtree: true });
      return () => observer.disconnect();
    }, []);
  // 탭 버튼: 접기
  const handleCollapse = (e: MouseEvent) => {
    e.stopPropagation();
    setCollapsed(true);
  };

  // 접힌 상태에서 빈 곳을 누르면 펼치기 (링크·로고·로그인 영역은 제외)
  const handleContentClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!collapsed) return;
    const target = e.target as HTMLElement;
    if (target.closest("a, button, .logo, .user-info")) return;
    setCollapsed(false);
  };

  // 접기 / 펼치기 애니메이션 (gsap)
  useLayoutEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;

    const isFirst = !mounted.current;
    mounted.current = true;

    // 처음 열 때 펼친 상태면 할 일 없음
    if (isFirst && !collapsed) return;
    // 이후엔 상태가 바뀌었을 때만 (개발 모드에서 두 번 실행돼도 한 번만)
    if (!isFirst && prevCollapsed.current === collapsed) return;
    prevCollapsed.current = collapsed;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(aside);
      const texts = q(TEXTS);
      const tabs = q(".side-tab");
      const lefts = q(".side-tab .left");
      const newBtn = q(".new-palette-btn");
      const plus = q(".new-palette-icon");
      const userInfo = q(".footer .user-info");
      const profile = q(".footer .profile");
      const logoSvg = q(".logo-svg");
      const letters = q(".logo-letter");
      const moving = [aside, ...tabs, ...lefts, ...newBtn, ...userInfo, ...profile];

      // 가운데 맞춤 계산: 35px 항목이 70px 안 가운데 오도록
      const bodyPad = parseFloat(getComputedStyle(q(".side-body")[0]).paddingLeft) || 0;
      const shift = (COLLAPSED_W - ITEM) / 2 - bodyPad;
      // 탭 아이콘이 35px 안 가운데 오도록 (아이콘마다 크기가 달라도)
      const iconPad = (el: Element) =>
        (ITEM - (el.querySelector("svg")?.getBoundingClientRect().width ?? 18)) / 2;

      // CSS transition 이 gsap 과 겹치지 않게 잠시 끔
      gsap.set(moving, { transition: "none" });

      if (collapsed) {
        openWidth.current = aside.getBoundingClientRect().width;

        const tl = gsap.timeline()
          // 글자 흐려짐과 폭 줄이기를 동시에 시작
          .to(texts, { autoAlpha: 0, duration: FADE, ease: "power1.out" }, 0)
          .set(texts, { display: "none" }, FADE)
          .set(lefts, { gap: 0 }, FADE)
          .to(aside, { width: COLLAPSED_W, minWidth: COLLAPSED_W, duration: MOVE, ease: EASE }, 0)
          .to(tabs, {
            width: ITEM, height: ITEM, minHeight: 0, marginLeft: shift,
            paddingTop: 0, paddingBottom: 0, paddingRight: 0,
            paddingLeft: (_: number, el: Element) => iconPad(el),
            duration: MOVE, ease: EASE,
          }, 0)
          .to(newBtn, { width: ITEM, height: ITEM, marginLeft: shift, duration: MOVE, ease: EASE }, 0)
          .to(userInfo, { paddingLeft: (COLLAPSED_W - ITEM) / 2, paddingRight: 0, duration: MOVE, ease: EASE }, 0)
          .to(profile, { width: ITEM, height: ITEM, duration: MOVE, ease: EASE }, 0)
          // + 아이콘: 버튼이 거의 작아졌을 때 나타남
          .to(plus, { autoAlpha: 1, duration: 0.15 }, MOVE * 0.5)
          // 로고: 글자가 끝(r)부터 하나씩 사라지고, 보이는 영역을 심볼만 남게 줄이면서 심볼 확대
          .to(letters, { autoAlpha: 0, duration: 0.08, stagger: { each: 0.015, from: "end" } }, 0)
          .to(logoSvg, { attr: { viewBox: "0 0 25 25", width: SYMBOL, height: SYMBOL }, duration: MOVE, ease: EASE }, 0);

        // 새로고침으로 접힌 채 열린 경우: 애니메이션 없이 바로 접힌 모양으로
        if (isFirst) tl.progress(1);
      } else {
        gsap.timeline({
          // 끝나면 인라인 스타일을 지워 CSS 원래 상태로
          onComplete: () => gsap.set([...moving, ...texts, ...plus, ...letters], { clearProps: "all" }),
        })
          .to(plus, { autoAlpha: 0, duration: FADE }, 0)
          .to(aside, { width: openWidth.current, minWidth: openWidth.current, duration: MOVE, ease: OPEN_EASE }, 0)
          .to(tabs, {
            width: "100%", height: 45, marginLeft: 0,
            paddingLeft: 12, paddingRight: 10,
            duration: MOVE, ease: OPEN_EASE,
          }, 0)
          .to(newBtn, { width: "100%", height: 45, marginLeft: 0, duration: MOVE, ease: OPEN_EASE }, 0)
          .to(userInfo, { paddingLeft: bodyPad, paddingRight: bodyPad, duration: MOVE, ease: OPEN_EASE }, 0)
          .to(profile, { width: 25, height: 25, duration: MOVE, ease: OPEN_EASE }, 0)
          // 글자 등장
          .set(lefts, { gap: 8 }, MOVE * 0.1)
          .set(texts, { display: "", autoAlpha: 0 }, MOVE * 0.1)
          .to(texts, { autoAlpha: 1, duration: 0.1, ease: "power1.out" }, MOVE * 0.1)
          // 로고: 원래 크기·영역으로 돌아오면서 글자가 앞(C)부터 하나씩 나타남
          .to(logoSvg, { attr: { viewBox: "0 0 126 25", width: 126, height: 25 }, duration: MOVE, ease: OPEN_EASE }, 0)
          .to(letters, { autoAlpha: 1, duration: 0.08, stagger: { each: 0.015, from: "start" } }, MOVE * 0.2);
      }
    }, aside);

    // 빠르게 다시 누르면 진행 중인 애니메이션만 멈춤 (스타일은 그대로 두고 거기서 이어감)
    return () => ctx.kill();
  }, [collapsed]);

  return (
    <aside id="sidebar" ref={asideRef} className={collapsed ? "is-collapsed" : ""}>
      <div className="sidebar-content" onClick={handleContentClick}>
        {/* sidebar main contents */}
        <div className="side-main side-wrap">
          <div className="side-head-wrap">
            <div className="side-header">
              <Link to="/" className="logo" aria-label="ColorMaker">
                <LogoMark />
              </Link>
              <div className="tab" onClick={handleCollapse} role="button" aria-label="사이드바 접기">
                <SideTab />
                <div className="tab-to-close">
                  <p className="close">Close Tab</p>
                </div>
              </div>
            </div>
          </div>

          <div className="side-body">
            <Link to="/create" className="new-palette-btn" title={collapsed ? "Create Palette" : undefined}>
              <div className="new-palette-inner">
                <PalettePlus className="new-palette-icon" aria-hidden="true" />
                <p className="new-palette tab-txt">Create Palette</p>
              </div>
            </Link>

            <div className="nav">
              <ul className="tab-items">
                <Link
                  to="/library"
                  className={`side-tab library ${isLibrary ? "current" : ""}`}
                  data-page={isLibrary ? "current" : ""}
                  title={collapsed ? "Library" : undefined}
                >
                  <div className="left">
                    <Books />
                    <p className="tab-txt">Library</p>
                  </div>
                  <div className="right r-c r-info">
                    <span className="count">{libraryCount}</span>
                  </div>
                </Link>

                <Link
                  to="/"
                  className={`side-tab trend ${isTrend ? "current" : ""}`}
                  data-page={isTrend ? "current" : ""}
                  title={collapsed ? "Color Palettes 2027" : undefined}
                >
                  <div className="left">
                    <Fire />
                    <p className="tab-txt">Color Palttes <span className="year">2027</span></p>
                  </div>
                </Link>

                <Link
                  to="/gradients"
                  className={`side-tab new-color ${isGradient ? "current" : ""}`}
                  data-page={isGradient ? "current" : ""}
                  title={collapsed ? "그라데이션 생성" : undefined}
                >
                  <div className="left">
                    <Gradient />
                    <p className="tab-txt">그라데이션 생성</p>
                  </div>
                </Link>

                <Link
                  to="/edit"
                  className={`side-tab new-color ${isEdit ? "current" : ""}`}
                  data-page={isEdit ? "current" : ""}
                  title={collapsed ? "Image Picker" : undefined}
                >
                  <div className="left">
                    <ImgEdit />
                    <p className="tab-txt">Image Picker</p>
                  </div>
                </Link>
              </ul>
            </div>
          </div>
        </div>

        {/* sidebar footer */}
        <div className="footer side-wrap">
          <div className="user-info">
            <GoogleLogin />
          </div>
        </div>
      </div>
    </aside>
  );
}