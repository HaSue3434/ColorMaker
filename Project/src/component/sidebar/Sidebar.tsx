import { Link, useLocation } from "react-router-dom";
import GoogleLogin from "./GoogleLogin";

import "../../common.css";
import "../../styles/sidebar/sidebar.css";
import Logo from "../../assets/logo/logo.svg?react";
import Tap from "../../assets/icons/tap.svg?react";

import Books from "../../assets/icons/books.svg?react";
import Fire from "../../assets/icons/fire.svg?react";
import Gradient from "../../assets/icons/substract.svg?react";
import ImgEdit from "../../assets/icons/img_edit.svg?react";

import { useLibraryCount } from "../../hooks/useLibraryCount";


export default function Sidebar() {
  const { pathname } = useLocation();
  const libraryCount = useLibraryCount(); // 색상표 보관소에 보관된 팔레트 수
  const isLibrary = pathname === "/library";
  const isTrend = pathname === "/";
  const isGradient = pathname === "/gradients";
  const isEdit = pathname === "/edit";

  return (
    <aside id="sidebar">
        <div className="sidebar-content">
          {/* sidebar main contents */}
          <div className="side-main side-wrap">
              <div className="side-head-wrap">
                  <div className="side-header">
                        <Link to={"/"} className="logo">
                              <Logo />
                        </Link>
                        <div className="tab">
                              <Tap />
                        </div>
                  </div>
              </div>

            <div className="side-body">
              <Link to="/create" className="new-palette-btn">
                <div><p className="new-palette">Create Palette</p></div>
              </Link>

              <div className="nav">
                <ul>
                  <Link
                    to="/library"
                    className={`side-tap library ${isLibrary ? "current" : ""}`}
                    data-page={isLibrary ? "current" : ""}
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