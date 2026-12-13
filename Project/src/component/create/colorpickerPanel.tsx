import "../../common.css";
import "../../styles/create/colorpickerPanel.css";

import CopyWhite from "../../assets/Icons/copy_white.svg?react"
import CopyBlack from "../../assets/Icons/copy_black.svg?react"
import DropdownArrow from "../../assets/Icons/dropdown-tag.svg?react";
import Reset from "../../assets/Icons/return.svg?react";
import RightArrow from "../../assets/Icons/RightArrow.svg?react";

export default function ColorPickerRightPanel() {
  return (
    <div className="current-color-field">
        <section className="cp-color-control cp-section">
            {/* 1. 2D 색상(채도/명도) 캔버스 */}
            <div className="cp-saturation-box" style={{ backgroundColor: "#FF2A00" }}>
              <div
                className="cp-thumb cp-thumb--canvas"
                style={{ left: "86%", top: "21%" }}
              />
            </div>
            {/* 1. 2D 색상(채도/명도) 캔버스 */}

            {/* 2. Hue(색조) 슬라이더 */}
            <div className="cp-hue-bar">
              <div className="cp-thumb cp-thumb--track" style={{ left: "12%" }} />
            </div>
            {/* 2. Hue(색조) 슬라이더 */}
        
            {/* 3. Alpha(투명도) 슬라이더 */}
            <div className="cp-alpha-bar">
              <div
                className="cp-alpha-overlay"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(220, 99, 68, 0) 0%, rgba(220, 99, 68, 1) 100%)",
                }}
              />
              <div
                className="cp-thumb cp-thumb--track"
                style={{ left: "100%", backgroundColor: "#DC6344" }}
              />
            </div>
            {/* 3. Alpha(투명도) 슬라이더 */}
            
            {/* 4. 포맷 선택 + 컬러 입력 + 복사 버튼 */}
            <div className="cp-value-row">
                <div className="format-select">
                    <div className="selected">
                        <p className="type">hex</p>
                        <DropdownArrow/>
                    </div>
                    <ul className="dropdown">
                        <li className="type"></li>
                        <li className="type"></li>
                        <li className="type"></li>
                    </ul>
                </div>
                <div className="cp-input-box">
                    <input
                      type="text"
                      className="cp-color-input"
                      defaultValue="#E46344"
                      aria-label="색상 코드 입력"
                    />
                    <div className="cp-icon-btn" aria-label="색상 복사">
                        <CopyWhite/>
                    </div>
                </div>
            </div>

        </section>
        

        {/* 5. Brightness 슬라이더 & 스와치 */}
        <section className="cp-section">

            <div className="brightness-wrap section-wrap">

                <div className="cp-section-header">
                    <p className="cp-section-title">Brightness</p>
                    <div className="cp-section-btn">
                      <Reset/>
                      <p className="btn">Reset</p>
                    </div>
                </div>

                <div className="cp-brightness">
                    <div className="cp-brightness-bar">
                        <div className="cp-thumb cp-thumb--track" style={{ left: "58%" }} />
                    </div>

                    <div className="cp-swatches">
                        <div
                          className="cp-swatch"
                          style={{ backgroundColor: "#3B130B" }}
                          aria-label="900"
                        />
                        <div
                          className="cp-swatch"
                          style={{ backgroundColor: "#742212" }}
                          aria-label="800"
                        />
                        <div
                          className="cp-swatch"
                          style={{ backgroundColor: "#B5361C" }}
                          aria-label="700"
                        />
                        <div
                          className="cp-swatch is-selected"
                          style={{ backgroundColor: "#DC6344" }}
                          aria-label="600"
                        >
                          <span className="cp-swatch-dot" />
                        </div>
                        <div
                          className="cp-swatch"
                          style={{ backgroundColor: "#E68B75" }}
                              aria-label="500"
                          />
                        <div
                          className="cp-swatch"
                          style={{ backgroundColor: "#F2BEB1" }}
                          aria-label="400"
                        />
                    </div>
                </div>
                

            </div>

        </section>

        {/* 6. Gradient palette */}
        <section className="cp-section">
            <div className="cp-gradient-wrap section-wrap">

                <div className="cp-section-header">
                    <p className="cp-section-title">Gradient</p>
                    <div className="cp-section-btn">
                      <p className="btn">Edit Gradient</p>
                      <RightArrow/>
                    </div>
                </div>

                <div className="cp-gradient-controls">
                  <div className="cp-mode-group">
                    <button type="button" className="cp-mode-btn is-active">
                      Linear
                    </button>
                    <button type="button" className="cp-mode-btn">
                      Radial
                    </button>
                  </div>

                  <button type="button" className="cp-copy-pill">
                    <CopyBlack/>
                    <span>복사</span>
                  </button>
                </div>

                <div
                  className="cp-gradient-preview"
                  style={{
                    background:
                      "linear-gradient(90deg, #E6765C 0%, #B423D8 100%)",
                  }}
                />
               </div>
        </section>
      </div>
  );
}