import type { ReactNode } from "react";
import { useCopyHex } from "../../hooks/useCopyHex";
import { getContrastTextColor } from "../../utils/color_constrast";
import Dropdown from "./CardDropdown";
import type { PaletteItem } from "../../api/palettes";

import CustomPalette from "../../assets/Icons/custom.svg?react";
import ScaleUp from "../../assets/Icons/scale_up.svg?react";
import LinePalette from "../../assets/Icons/line_palette.svg?react";
import CardArrow from "../../assets/Icons/card_arrow.svg?react";
import Copy from "../../assets/Icons/copy.svg?react";
import ImgSave from "../../assets/Icons/img_save.svg?react";
import PaletteSave from "../../assets/Icons/save.svg?react";
import NonSave from "../../assets/Icons/non_save.svg?react";

interface PaletteCardProps {
  item: PaletteItem;
  /** 카드 하단 오른쪽 첫 번째 칸 (좋아요 버튼 / "내 팔레트" 등) */
  badge: ReactNode;
  /** 편집(custom) 버튼 드롭다운 안에 들어갈 내용 (안 넘기면 예시 항목) */
  menu?: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
}

/**
 * 팔레트 카드 (팔레트 모음 / 색상표 보관소 공통)
 * - 색상을 누르면 HEX 복사
 * - 하단: 이름, 태그(3개까지), badge, 편집 버튼(누르면 드롭다운)
 */
export default function PaletteCard({ item, badge, menu, selected = false, onSelect }: PaletteCardProps) {
  const { isCopied, copyHex } = useCopyHex({ resetDelay: 1500 });

  return (
    <div
      className="palette-card comm-card"
      data-select={selected ? "selected" : ""}
      onClick={onSelect}
    >
      <div className="palette">
        {item.colors.map((hex, cIdx) => {
          const keyId = `${item.id}-${cIdx}`;
          return (
            <div
              key={keyId}
              className="p-color"
              style={{ backgroundColor: hex, cursor: "pointer" }}
              onClick={(e) => copyHex(hex, keyId, e)}
            >
              <div className="hex-code" style={{ color: getContrastTextColor(hex) }}>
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
              {item.tags.slice(0, 3).map((tag, tIdx) => (
                <p key={`${item.id}-tag-${tIdx}`} className="tag">
                  {tag}
                </p>
              ))}
              {item.tags.length > 3 && <p className="tag">...</p>}
            </div>
          </div>
        </div>
        <div className="foot-r">
            {badge}
            <Dropdown
              trigger={<CustomPalette />}
              triggerClassName="custom btn foot-box"
              label={`${item.paletteName} 메뉴`}
            >
              {menu ?? (

                  <ul className="custom-dropdown-list">
                        <ul className="depth1 list-comm sub-menu">

                            <div className="list">
                                <div className="left">
                                    <div className="icon">
                                        <LinePalette/>
                                    </div>
                                    <p className="list-txt">색상 편집</p>
                                </div>

                                <div className="right">
                                    <CardArrow/>
                                </div>
                            </div>

                            <div className="sub-menu-wrap">
                                <li className="depth2 list-comm"></li>
                                <li className="depth2 list-comm"></li>
                                <li className="depth2 list-comm"></li>
                            </div>
                        </ul>
                        <li className="depth1 list-comm">
                            <div className="list">
                                <div className="left">
                                    <div className="icon">
                                        <ScaleUp/>
                                    </div>
                                    <p className="list-txt">전체 화면으로 보기</p>
                                </div>
                            </div>
                        </li>

                        <li className="depth1 list-comm sub-menu">
                            <div className="list">
                                <div className="left">
                                    <div className="icon">
                                        <Copy/>
                                    </div>
                                    <p className="list-txt">복사</p>
                                </div>

                                <div className="right">
                                    <CardArrow/>
                                </div>
                            </div>

                            <div className="sub-menu-wrap">
                                <li className="depth2 list-comm"></li>
                                <li className="depth2 list-comm"></li>
                                <li className="depth2 list-comm"></li>
                            </div>
                        </li>
                        <span className="hr"></span>
                        <li className="depth1 list-comm">
                            <div className="list">
                                <div className="left">
                                    <div className="icon">
                                        <ImgSave/>
                                    </div>
                                    <p className="list-txt">이미지 다운로드</p>
                                </div>
                            </div>
                        </li>
                        <li className="depth1 list-comm">
                            <div className="list">
                                <div className="left">
                                    <div className="icon">
                                        <NonSave/>
                                    </div>
                                    <p className="list-txt">저장</p>
                                </div>
                            </div>
                        </li>
                  </ul>
              )}
          </Dropdown>
        </div>
      </div>
    </div>
  );
}
