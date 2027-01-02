import Dropdown from "../../component/common/CardDropdown";
import { copyText } from "../../utils/copyText";
import { toGradientCss, type RecommendItem } from "../../utils/recommendGradient";

import CustomIcon from "../../assets/icons/custom.svg?react";
import Pen from "../../assets/icons/pen.svg?react";
import Copy from "../../assets/icons/copy.svg?react";
import CardArrow from "../../assets/icons/card_arrow.svg?react";
import ICSS from "../../assets/icons/css.svg?react";
import ISCSS from "../../assets/icons/scss.svg?react";
import ITailwind from "../../assets/icons/tailwind.svg?react";
import ScaleUp from "../../assets/icons/scale_up.svg?react";


interface Props {
  item: RecommendItem;
  /** "그라데이션 편집" 눌렀을 때 */
  onEdit?: (item: RecommendItem) => void;
  triggerClassName?: string;
}

export default function GradientCustomDropdown({ item, onEdit, triggerClassName = "more-btn btn" }: Props) {
  const css = toGradientCss(item);

  return (
    <Dropdown trigger={<CustomIcon />} triggerClassName={triggerClassName} label={`${item.name} 메뉴`}>
      <ul className="custom-dropdown-list dropdown-list">
        {onEdit && (
          <li className="depth1 list-comm">
            <div className="list" role="menuitem" onClick={() => onEdit(item)}>
              <div className="left">
                <div className="icon">
                  <Pen />
                </div>
                <p className="list-txt">그라데이션 편집</p>
              </div>
            </div>
          </li>
        )}

        <li className="depth1 list-comm sub-menu">
            <div className="list list-hover">
                <div className="left">
                    <div className="icon">
                      <ScaleUp />
                    </div>
                    <p className="list-txt">전체화면으로 보기</p>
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
              <div className="list" role="menuitem"
                onClick={() => copyText(`background: ${css};`, "CSS 코드가 복사되었습니다")}>
                <div className="left">
                  <div className="icon"><ICSS /></div>
                  <p className="list-txt">CSS</p>
                </div>
              </div>
            </li>
            <li className="depth2 list-comm">
              <div className="list" role="menuitem"
                onClick={() => copyText(`$gradient: ${css};`, "SCSS 코드가 복사되었습니다")}>
                <div className="left">
                  <div className="icon"><ISCSS /></div>
                  <p className="list-txt">SCSS</p>
                </div>
              </div>
            </li>
            <li className="depth2 list-comm">
              <div className="list" role="menuitem"
                onClick={() => copyText(`bg-[${css.replace(/\s+/g, "_")}]`, "Tailwind 코드가 복사되었습니다")}>
                <div className="left">
                  <div className="icon"><ITailwind /></div>
                  <p className="list-txt">Tailwind</p>
                </div>
              </div>
            </li>
          </ul>
        </li>
        
      </ul>
    </Dropdown>
  );
}