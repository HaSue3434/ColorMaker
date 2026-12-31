import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import Dropdown from "./CardDropdown";
import { useLikes } from "../../hooks/useLikes";
import type { PaletteItem } from "../../api/palettes";
import { copyText } from "../../utils/copyText";
import { toCss } from "../../utils/paletteExport/toCss";
import { toScss } from "../../utils/paletteExport/toScss";
import { toTailwind } from "../../utils/paletteExport/toTailwind";
import { downloadPaletteImage } from "../../utils/paletteExport/downloadImage";
import type { EditPaletteState, GradientPaletteState } from "../../utils/editPaletteNavigation";


import CustomPalette from "../../assets/icons/custom.svg?react";
import ScaleUp from "../../assets/icons/scale_up.svg?react";
import LinePalette from "../../assets/icons/line_palette.svg?react";
import CardArrow from "../../assets/icons/card_arrow.svg?react";
import Copy from "../../assets/icons/copy.svg?react";
import ImgSave from "../../assets/icons/img_save.svg?react";
import ImgPicker from "../../assets/icons/img_picker.svg?react";
import NonSave from "../../assets/icons/non_save.svg?react";
import Pen from "../../assets/icons/pen.svg?react";
import PaletteSaved from "../../assets/icons/palette-saved.svg?react";

import ICSS from "../../assets/icons/css.svg?react";
import ISCSS from "../../assets/icons/scss.svg?react";
import ITailwind from "../../assets/icons/tailwind.svg?react";





interface PaletteCustomDropdownProps {
  item: PaletteItem;
  /** 저장(좋아요) 대상 id — 없으면 저장 항목을 숨김 (예: 일반 사용자의 "내 팔레트") */
  likeId?: string | number;
  /** 있으면 "팔레트 삭제" 항목이 보임 (색상표 보관소에서만 넘김) */
  onDelete?: () => void;
  /** 페이지마다 다른 메뉴를 넣고 싶을 때 (안 넘기면 기본 메뉴) */
  children?: ReactNode;
  triggerClassName?: string;
}

export default function PaletteCustomDropdown({ 
    item, 
    likeId, 
    onDelete, 
    children, 
    triggerClassName = "custom btn foot-box" }: PaletteCustomDropdownProps) {

    const { isLiked, toggleLike } = useLikes();
    const saved = likeId !== undefined && isLiked(likeId);

    const navigate = useNavigate();
    // 색상 편집: 이 팔레트 색상을 가지고 색상 만들기 페이지로
    const editColors = () => {
      const state: EditPaletteState = { colors: item.colors };
      navigate("/create", { state });
    };
    const makeGradient = () => {
        const [, , point, subPoint] = item.colors;
        const state: GradientPaletteState = { gradientColors: [point, subPoint] };
        navigate("/gradients", { state });
    };
  return (
    <Dropdown
      trigger={<CustomPalette />}
      triggerClassName={triggerClassName}
      label={`${item.paletteName} 메뉴`}
    >
      {children ?? (
        <ul className="custom-dropdown-list dropdown-list">
          <ul className="depth1 list-comm sub-menu">
            <div className="list">
              <div className="left">
                <div className="icon">
                  <LinePalette />
                </div>
                <p className="list-txt">색상 편집</p>
              </div>
              <div className="right">
                <CardArrow />
              </div>
            </div>

            <ul className="sub-menu-wrap dropdown-list">
              <li className="depth2 list-comm">
                <div className="list" role="menuitem" onClick={editColors}>
                  <div className="left">
                    <div className="icon">
                      <LinePalette />
                    </div>
                    <p className="list-txt">색상 편집</p>
                  </div>
                </div>
              </li>
              <li className="depth2 list-comm">
                <div className="list" role="menuitem" onClick={makeGradient}>
                  <div className="left">
                    <div className="icon">
                      <Pen />
                    </div>
                    <p className="list-txt">그라데이션 생성</p>
                  </div>
                </div>
              </li>
              <li className="depth2 list-comm">
                <div className="list">
                  <div className="left">
                    <div className="icon">
                      <ImgPicker />
                    </div>
                    <p className="list-txt">이미지 피커</p>
                  </div>
                </div>
              </li>
            </ul>
          </ul>

          <li className="depth1 list-comm">
            <div className="list">
              <div className="left">
                <div className="icon">
                  <ScaleUp />
                </div>
                <p className="list-txt">전체 화면으로 보기</p>
              </div>
            </div>
          </li>

          <li className="depth1 list-comm sub-menu">
            <div className="list list-hover">
              <div className="left">
                <div className="icon">
                  <Copy />
                </div>
                <p className="list-txt">복사</p>
              </div>
              <div className="right">
                <CardArrow />
              </div>
            </div>

            <ul className="sub-menu-wrap dropdown-list">
              <li className="depth2 list-comm">
                <div className="list copy-css" role="menuitem"
                 onClick={() => copyText(toCss(item), "CSS 코드가 복사되었습니다")}>
                  <div className="left">
                    <div className="icon">
                      <ICSS />
                    </div>
                    <p className="list-txt">CSS</p>
                  </div>
                </div>
              </li>
              <li className="depth2 list-comm">
                <div className="list copy-scss" role="menuitem" 
                 onClick={() => copyText(toScss(item), "SCSS 코드가 복사되었습니다")}>
                  <div className="left">
                    <div className="icon">
                      <ISCSS />
                    </div>
                    <p className="list-txt">SCSS</p>
                  </div>
                </div>
              </li>
              <li className="depth2 list-comm">
                <div className="list copy-tailwind" role="menuitem"
                 onClick={() => copyText(toTailwind(item), "Tailwind 코드가 복사되었습니다")}>
                  <div className="left">
                    <div className="icon">
                      <ITailwind />
                    </div>
                    <p className="list-txt">Tailwind</p>
                  </div>
                </div>
              </li>
            </ul>
          </li>

          <span className="hr"></span>

          <li className="depth1 list-comm">
            <div className="list download-image" role="menuitem" 
             onClick={() => downloadPaletteImage(item)}>
              <div className="left">
                <div className="icon">
                  <ImgSave />
                </div>
                <p className="list-txt">이미지 다운로드</p>
              </div>
            </div>
          </li>

            {likeId !== undefined && (
              <li
                className={`depth1 list-comm save${saved ? " is-saved" : ""}`}
                onClick={() => toggleLike(likeId, item.likes)}
              >
                <div className="list">
                  <div className="left">
                      <div className="icon">
                          {saved ? <PaletteSaved />:<NonSave />}

                      </div>
                      <p className="list-txt">
                          {saved ? "저장 취소" : "저장"}
                      </p>
                  </div>
                </div>
              </li>
            )}

            {onDelete && (
                <li className="depth1 list-comm remove-depth">
                    <div className="list remove" role="menuitem" 
                      onClick={onDelete}>
                        <div className="left">
                            <div className="icon">
                              <ImgSave />
                            </div>
                            <p className="list-txt">삭제</p>
                        </div>
                    </div>
                </li>
            )}
                

        </ul>
      )}
    </Dropdown>
  );
}