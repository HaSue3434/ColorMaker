import { Link, useLocation } from "react-router-dom";
import "../../common.css";
import "../../styles/sidebar/sidebar.css";
import Logo from "../../assets/logo/logo.svg?react";
import Tap from "../../assets/icons/tap.svg?react";
import Plus from "../../assets/icons/plus_white.svg?react";

import Books from "../../assets/icons/books.svg?react";
import Fire from "../../assets/icons/fire.svg?react";
import Palette from "../../assets/icons/Palette.svg?react";
import Gradient from "../../assets/icons/substract.svg?react";
import ImgEdit from "../../assets/icons/img_edit.svg?react";
import Delete from "../../assets/icons/trash.svg?react";

export default function Sidebar() {
  const { pathname } = useLocation();

  const isLibrary = pathname === "/library";
  const isTrend = pathname === "/";
  const isCreate = pathname === "/create";
  const isGradient = pathname === "/gradient";
  const isEdit = pathname === "/edit";

  return (
    <aside id="sidebar">
      <div className="sidebar-content">
        {/* sidebar main contents */}
        <div className="side-main side-wrap">
          <div className="side-head">
            <div className="side-header">
              <div className="logo">
                <Logo />
              </div>
              <div className="tab">
                <Tap />
              </div>
            </div>

            <div className="user-info"></div>
          </div>

          <div className="side-body">
            <div className="new-palette-btn">
              <div><Plus height={18} width={18} /></div>
              <div><p>New Palette</p></div>
            </div>

            <div className="nav">
              <ul>
                <Link
                  to="/library"
                  className={`side-tap library ${isLibrary ? "current" : ""}`}
                  data-page={isLibrary ? "current" : ""}
                >
                  <div className="left">
                    <Books />
                    <p>색상표 보관소</p>
                  </div>
                  <div className="right r-c r-info">
                    <span className="count">0</span>
                  </div>
                </Link>

                <Link
                  to="/"
                  className={`side-tap trend ${isTrend ? "current" : ""}`}
                  data-page={isTrend ? "current" : ""}
                >
                  <div className="left">
                    <Fire />
                    <p>트렌드 팔레트</p>
                  </div>
                  <div className="right trend-year-r r-info">
                    <span className="trend-year">2026</span>
                  </div>
                </Link>

                <Link
                  to="/create"
                  className={`side-tap new-color ${isCreate ? "current" : ""}`}
                  data-page={isCreate ? "current" : ""}
                >
                  <div className="left">
                    <Palette />
                    <p>색상 만들기</p>
                  </div>
                  <div className="right r-c r-info">
                    <span className="count">0</span>
                  </div>
                </Link>
                <Link
                  to="/gradient"
                  className={`side-tap new-color ${isGradient ? "current" : ""}`}
                  data-page={isGradient ? "current" : ""}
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
                >
                  <div className="left">
                    <ImgEdit />
                    <p>이미지 편집</p>
                  </div>
                </Link>
              </ul>
            </div>
          </div>
        </div>

        {/* sidebar footer */}
        <div className="footer side-wrap">
          <div className="del-wrap">
            <div className="del-box">
              <div className="t-left">
                <Delete />
                <span className="txt-l">Delete</span>
              </div>
              <div className="t-right trash-count r-c r-info">
                <span className="count">0</span>
              </div>
            </div>
          </div>
          <div className="cloud"></div>
        </div>
      </div>
    </aside>
  );
}