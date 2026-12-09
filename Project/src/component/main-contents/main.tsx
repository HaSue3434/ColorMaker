import { useState } from "react";
import { useCopyHex } from "../../hooks/useCopyHex";
import { getContrastTextColor } from "../../utils/color_constrast";

import "../../common.css";
import "../../styles/main/styles.css";
import "../../styles/main/palette_lab.css";
import "../../styles/main/media/media_style.css";

/*import ClickedHeart from "../../assets/Icons/clicked_ht.svg?react"*/
import NonClickedHt from "../../assets/Icons/non_clicked_ht.svg?react";
import CustomPalette from "../../assets/Icons/custom.svg?react";

import Icon1 from "../../assets/Icons/icon1.svg?react";
import Icon2 from "../../assets/Icons/icon2.svg?react";
import Icon3 from "../../assets/Icons/icon3.svg?react";

export interface PaletteItem {
  id: string | number;
  colors: string[];
  paletteName: string;
  tags: string[];
  likes: string | number;
}

interface Props {
  palettes?: PaletteItem[];
}

// Test
const samplePalettes: PaletteItem[] = [
  {
    id: 1,
    colors: ["#F4F4F4", "#181818", "#E46344", "#AC1DFF", "#E4E4E4"],
    paletteName:"바다색·라임·카멜",
    tags: ["#UI/UX", "#Brand", "#Minimal"],
    likes: "1.25K",
  },
  {
    id: 2,
    colors: ["#FAF7F2", "#231914", "#FF7A59", "#34D399", "#E6DDD0"],
    paletteName:"바다색·라임·카멜",
    tags: ["#Editorial", "#Lifestyle", "#Warm","#Warm","#Warm"],
    likes: "960",
  },
  {
    id: 3,
    colors: ["#FAF7F2", "#231914", "#FF7A59", "#34D399", "#E6DDD0"],
    paletteName:"바다색·라임·카멜",
    tags: ["#Editorial", "#Lifestyle", "#Warm","#Warm","#Warm"],
    likes: "960",
  },
  {
    id: 4,
    colors: ["#FAF7F2", "#231914", "#FF7A59", "#34D399", "#E6DDD0"],
    paletteName:"바다색·라임·카멜",
    tags: ["#Editorial", "#Lifestyle", "#Warm","#Warm","#Warm"],
    likes: "960",
  },

];
// Test

const FALLBACK_COLORS = ["#F4F4F4", "#181818", "#E46344", "#AC1DFF", "#E4E4E4"];
const FALLBACK_PALETTE: PaletteItem = {
  id: "fallback",
  colors: FALLBACK_COLORS,
  paletteName: "",
  tags: [],
  likes: "",
};
export default function Main({ palettes = samplePalettes }: Props) {
    const [selectedIndex, setSelectedIndex] = useState<number>(0);
    const { isCopied, copyHex } = useCopyHex({ resetDelay: 1500 });

    const activeIndex =
      palettes.length === 0
        ? -1
        : selectedIndex >= palettes.length || selectedIndex < 0
        ? 0
        : selectedIndex;
    const activePalette = activeIndex >= 0 ? palettes[activeIndex] : FALLBACK_PALETTE;
    const activeColors = [
            activePalette.colors[0] ?? FALLBACK_COLORS[0],
            activePalette.colors[1] ?? FALLBACK_COLORS[1],
            activePalette.colors[2] ?? FALLBACK_COLORS[2],
            activePalette.colors[3] ?? FALLBACK_COLORS[3],
            activePalette.colors[4] ?? FALLBACK_COLORS[4],
        ]

    const [
      mainBgColor,
      subBgColor,
      pointColor,
      subPointColor,
      borderColor,
    ] = activeColors;

    const mainSampleTextColor = getContrastTextColor(
      mainBgColor,
      subBgColor,
      "#F4F4F4"
    );
    const subSampleTextColor = getContrastTextColor(
      subBgColor,
      "#181818",
      mainBgColor
    );
    const pointTextColor = getContrastTextColor(pointColor, "#181818", "#F4F4F4");
    const subPointTextColor = getContrastTextColor(
      subPointColor,
      "#181818",
      "#F4F4F4"
    );
    const borderBtnTextColor = getContrastTextColor(
      borderColor,
      "#181818",
      "#F4F4F4"
    );

    return (
      <>
        <div className="main-container">
          <div className="wrap">
            <div className="banner-container">
              <div className="main-handler sample">
                <div className="txt-content">
                  <p className="eyebrow">2026 Color Forecast</p>
                  <h3 className="main-txt">가장 많이 저장된 팔레트</h3>
                  <p className="sub-txt">
                    카드를 클릭하면 상단 프리뷰에 색조화가 즉시 적용되며, 색상을 눌러 코드를 복사할 수 있습니다.
                  </p>
                </div>
                {/* 공통으로 적용될 팔레트 카드 */}
                <div className="palette-card comm-card">
                  <div className="palette">
                    {[
                      { cls: "main-background", hex: mainBgColor },
                      { cls: "sub-background", hex: subBgColor },
                      { cls: "main-point", hex: pointColor },
                      { cls: "sub-point", hex: subPointColor },
                      { cls: "border", hex: borderColor },
                    ].map((colorItem, cIdx) => {
                      const keyId = `featured-${cIdx}`;
                      const hexTextColor = getContrastTextColor(colorItem.hex);
                      return (
                        <div
                          key={keyId}
                          className={`p-color ${colorItem.cls}`}
                          style={{ backgroundColor: colorItem.hex, cursor: "pointer" }}
                          onClick={(e) => copyHex(colorItem.hex, keyId, e)}
                        >
                          <div
                            className="hex-code"
                            style={{ color: hexTextColor }}
                          >
                            {isCopied(keyId) ? "Copied!" : colorItem.hex}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="card-footer">
                    <div className="foot-l">
                        <div className="palette-infor">
                            <div className="palette-name">
                                <p className="name">{activePalette?.paletteName ?? ""}</p>
                            </div>
                            <div className="palette-tag">
                              {(activePalette?.tags ?? []).slice(0, 3).map((tag, tIdx) => (
                                <p key={`featured-tag-${tIdx}`} className="tag">
                                  {tag}
                                </p>
                              ))}
                              {(activePalette?.tags?.length ?? 0) > 3 && (
                                <p className="tag">...</p>
                              )}
                            </div>
                        </div>
                        {/* 
                          <div className="tag-arr">
                            <p className="tag foot-box">
                              {activeIndex >= 0 ? palettes[activeIndex].tags[0] ?? "#UI/UX" : ""}
                            </p>
                          </div>
                        */}
                    </div>
                    <div className="foot-r">
                        <div className="custom btn foot-box">
                            <NonClickedHt />
                            <p className="count">{activeIndex >= 0 ? palettes[activeIndex].likes : ""}</p>
                        </div>
                        <div className="custom btn foot-box">
                          <CustomPalette />
                        </div>
                    </div>
                  </div>
                </div>
                {/* 공통으로 적용될 팔레트 카드 */}
              </div>

              {/* preview section */}
              <div
                className="main-background-sample sample"
                style={{ backgroundColor: mainBgColor, color: mainSampleTextColor }}
              >
                <div className="sub-sample" style={{ backgroundColor: subBgColor }}>
                  <p style={{ color: subSampleTextColor }}>
                    Background {mainBgColor}
                  </p>
                </div>
                <div className="ex-txt">
                  <p className="ex-main-txt" style={{ color: mainSampleTextColor }}>
                    Style Preview
                  </p>
                  <p className="ex-sub-txt" style={{ color: mainSampleTextColor }}>
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                  </p>
                </div>
              </div>

              <div className="sample-guide sample">
                <div className="ex-styles box-style-guide">
                  <div
                    className="button-color point"
                    style={{ backgroundColor: pointColor, color: pointTextColor }}
                  >
                    <p style={{ color: pointTextColor }}>Button Color</p>
                  </div>
                  <div
                    className="button-color sub-point"
                    style={{ backgroundColor: subPointColor, color: subPointTextColor }}
                  >
                    <p style={{ color: subPointTextColor }}>Button Color</p>
                  </div>
                  <div
                    className="button-color border"
                    style={{ backgroundColor: borderColor, color: borderBtnTextColor }}
                  >
                    <p style={{ color: borderBtnTextColor }}>Button Color</p>
                  </div>
                </div>

                <div
                  className="ex-styles sub-background-guide"
                  style={{ backgroundColor: subBgColor }}
                >
                  <div className="guide-sub">
                    <p className="ex-main-txt" style={{ color: subSampleTextColor }}>
                      Sub Background: <span style={{ color: pointColor }}>{subBgColor}</span>
                    </p>
                    <p className="ex-sub-txt" style={{ color: subSampleTextColor }}>
                      Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                    </p>
                  </div>
                  <div className="background-on-btn">
                    <div
                      className="main-point-btn on-btn"
                      style={{ backgroundColor: pointColor, color: pointTextColor }}
                    >
                      {pointColor}
                    </div>
                    <div
                      className="sub-point-btn on-btn"
                      style={{ backgroundColor: subPointColor, color: subPointTextColor }}
                    >
                      {subPointColor}
                    </div>
                  </div>
                </div>

                <div className="ex-styles box-style-guide">
                  <div className="circle-palette">
                    <div
                      className="circle-c background"
                      style={{ backgroundColor: mainBgColor }}
                    ></div>
                    <div
                      className="circle-c sub-background"
                      style={{ backgroundColor: subBgColor }}
                    ></div>
                    <div
                      className="circle-c point"
                      style={{ backgroundColor: pointColor }}
                    ></div>
                    <div
                      className="circle-c sub-point"
                      style={{ backgroundColor: subPointColor }}
                    ></div>
                    <div
                      className="circle-c border"
                      style={{ backgroundColor: borderColor }}
                    ></div>
                  </div>
                  <div className="icon-boxs">
                    <div
                      className="comm-ico-box sub-background"
                      style={{ backgroundColor: subBgColor }}
                    >
                      <Icon1 />
                    </div>
                    <div
                      className="comm-ico-box sub-point"
                      style={{ backgroundColor: subPointColor }}
                    >
                      <Icon2 />
                    </div>
                    <div
                      className="comm-ico-box main-point"
                      style={{ backgroundColor: pointColor }}
                    >
                      <Icon3 />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* other palettes */}
            <div className="palette-lab">
              <div className="curated">
                <p className="eyebrow">2026 Curated Palettes</p>
                <h3 className="main-txt">더 많은 팔레트 탐색하기</h3>
                <p className="sub-txt">작업 스타일에 꼭 맞는 배색을 쉽고 빠르게 찾아보세요.</p>
              </div>

              <div className="palette-explore">
                {palettes.map((item, idx) => (
                  <div
                    key={item.id}
                    className="palette-card comm-card"
                    data-select={activeIndex === idx ? "selected" : ""}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    <div className="palette">
                      {item.colors.map((hex, cIdx) => {
                        const keyId = `${item.id}-${cIdx}`;
                        const hexTextColor = getContrastTextColor(hex);
                        return (
                          <div
                            key={keyId}
                            className="p-color"
                            style={{ backgroundColor: hex, cursor: "pointer" }}
                            onClick={(e) => copyHex(hex, keyId, e)}
                          >
                            <div
                              className="hex-code"
                              style={{ color: hexTextColor }}
                            >
                              {isCopied(keyId) ? "Copied!" : hex}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="card-footer">
                        <div className="foot-l">
                            <div className="palette-infor">
                                <div className="palette-name">
                                    <p className="name">{item.paletteName}</p>
                                </div>
                                <div className="palette-tag">
                                  {(item.tags ?? []).slice(0, 3).map((tag, tIdx) => (
                                    <p key={`${item.id}-tag-${tIdx}`} className="tag">
                                      {tag}
                                    </p>
                                  ))}
                                  {(item.tags?.length ?? 0) > 3 && (
                                    <p className="tag">...</p>
                                  )}
                                </div>
                            </div>
                        </div>
                        <div className="foot-r">
                          <div className="custom btn foot-box">
                              <NonClickedHt />
                              <p className="count">{item.likes}</p>
                          </div>
                          <div className="custom btn foot-box">
                            <CustomPalette />
                          </div>
                        </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* other palettes */}
          </div>
        </div>
      </>
    );
}   