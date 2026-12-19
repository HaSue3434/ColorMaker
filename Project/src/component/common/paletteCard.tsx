import type { ReactNode } from "react";
import { useCopyHex } from "../../hooks/useCopyHex";
import { getContrastTextColor } from "../../utils/color_constrast";
import type { PaletteItem } from "../../api/palettes";

import CustomPalette from "../../assets/Icons/custom.svg?react";

interface PaletteCardProps {
  item: PaletteItem;
  /** 카드 하단 오른쪽 첫 번째 칸 (좋아요 버튼 / "내 팔레트" 등) */
  badge: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
}

/**
 * 팔레트 카드 (팔레트 모음 / 색상표 보관소 공통)
 * - 색상을 누르면 HEX 복사
 * - 하단: 이름, 태그(3개까지), badge, 편집 버튼
 */
export default function PaletteCard({ item, badge, selected = false, onSelect }: PaletteCardProps) {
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
          <div className="custom btn foot-box">
            <CustomPalette />
          </div>
        </div>
      </div>
    </div>
  );
}
