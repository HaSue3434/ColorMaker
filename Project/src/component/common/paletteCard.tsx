import type { ReactNode } from "react";
import { useCopyHex } from "../../hooks/useCopyHex";
import { getContrastTextColor } from "../../utils/color_constrast";
import PaletteCustomDropdown from "./PaletteCustomDropdown";
import type { PaletteItem } from "../../api/palettes";

interface PaletteCardProps {
  item: PaletteItem;
  badge: ReactNode;
  menu?: ReactNode;
  /** 드롭다운 "저장" 대상 id (없으면 저장 항목 숨김) */
  likeId?: string | number;
  selected?: boolean;
  onSelect?: () => void;
}

export default function PaletteCard({ item, badge, menu, likeId, selected = false, onSelect }: PaletteCardProps) {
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
            <PaletteCustomDropdown item={item} likeId={likeId}>
                {menu}
            </PaletteCustomDropdown>
        </div>
      </div>
    </div>
  );
}