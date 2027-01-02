import { useState, type MouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import GoogleLogin from "./GoogleLogin";

import "../../common.css";
import "../../styles/sidebar/sidebar.css";
import Logo from "../../assets/logo/logo.svg?react";
import SymbolMark from "../../assets/logo/symbolMark.svg?react";
import SideTab from "../../assets/icons/sideTab.svg?react";

import Books from "../../assets/icons/books.svg?react";
import Fire from "../../assets/icons/fire.svg?react";
import Gradient from "../../assets/icons/substract.svg?react";
import ImgEdit from "../../assets/icons/img_edit.svg?react";
import PalettePlus from "../../assets/icons/palttePlus.svg?react";

import { useLibraryCount } from "../../hooks/useLibraryCount";

export default function Sidebar() {
  const { pathname } = useLocation();
  const libraryCount = useLibraryCount(); // 색상표 보관소에 보관된 팔레트 수
  const isLibrary = pathname === "/library";
  const isTrend = pathname === "/";
  const isGradient = pathname === "/gradients";
  const isEdit = pathname === "/edit";

  const [collapsed, setCollapsed] = useState(false);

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

  return (
    <aside id="sidebar" className={collapsed ? "is-collapsed" : ""}>
      <div className="sidebar-content" onClick={handleContentClick}>
        {/* sidebar main contents */}
        <div className="side-main side-wrap">
          <div className="side-head-wrap">
            <div className="side-header">
                <Link to="/" className="logo" aria-label="ColorMaker">
                  <Logo className="logo-full" />
                  <SymbolMark className="symbol-mark" aria-hidden="true" />
                </Link>
              <div className="tab" onClick={handleCollapse} role="button" aria-label="사이드바 접기">
                <SideTab />
                <div className="tab-to-close">
                  <p className="close">Close Tab</p>
                </div>
              </div>
            </div>
          </div>

          <div className={`side-body ${collapsed ? "body-collapsed" : ""}`}>
            <Link to="/create" className="new-palette-btn" title={collapsed ? "Create Palette" : undefined}>
              <div className="new-palette-inner">
                <PalettePlus className="new-palette-icon" aria-hidden="true" />
                <p className="new-palette">Create Palette</p>
              </div>
            </Link>

            <div className="nav">
              <ul>
                <Link
                  to="/library"
                  className={`side-tap library ${isLibrary ? "current" : ""}`}
                  data-page={isLibrary ? "current" : ""}
                  title={collapsed ? "Library" : undefined}
                >
                  <div className="left">
                    <Books />
                    <p>Library</p>
                  </div>
                  <div className="right r-c r-info">
                    <span className="count">{libraryCount}</span>
                  </div>
                </Link>

                <Link
                  to="/"
                  className={`side-tap trend ${isTrend ? "current" : ""}`}
                  data-page={isTrend ? "current" : ""}
                  title={collapsed ? "Color Palettes 2027" : undefined}
                >
                  <div className="left">
                    <Fire />
                    <p>Color Palttes <span className="year">2027</span></p>
                  </div>
                </Link>

                <Link
                  to="/gradients"
                  className={`side-tap new-color ${isGradient ? "current" : ""}`}
                  data-page={isGradient ? "current" : ""}
                  title={collapsed ? "그라데이션 생성" : undefined}
                >
                  <div className="left">
                    <Gradient />
                    <p>그라데이션 생성</p>
                  </div>
                </Link>

                <Link
                  to="/edit"
                  className={`side-tap new-color ${isEdit ? "current" : ""}`}
                  data-page={isEdit ? "current" : ""}
                  title={collapsed ? "Image Picker" : undefined}
                >
                  <div className="left">
                    <ImgEdit />
                    <p>Image Picker</p>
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