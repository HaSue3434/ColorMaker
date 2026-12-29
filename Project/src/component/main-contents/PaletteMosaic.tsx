import { useState } from "react";
import { randomPalette } from "./randomPalette";
import "../../styles/main/paletteMosaic.css";

interface PaletteMosaicProps {
  /** 가로 칸 수 */
  columns?: number;
  /** 세로 칸 수 */
  rows?: number;
  /** 기울어져 떠 있는 강조 팔레트 ("#RRGGBB" 5개). 없으면 표시 안 함 */
  featured?: string[];
  className?: string;
}

interface Tile {
  id: number;
  colors: string[];
}

/**
 * 메인 페이지 전용: 랜덤 팔레트가 격자로 깔리고, 하나가 기울어져 떠 있는 장식
 * 페이지에 들어올 때마다 팔레트와 강조 팔레트 위치가 바뀜
 *
 * <PaletteMosaic featured={["#F4F4F4", "#181818", "#E46344", "#AC1DFF", "#E4E4E4"]} />
 */
export default function PaletteMosaic({ columns = 6, rows = 7, featured, className = "" }: PaletteMosaicProps) {
  // 처음 그릴 때 한 번만 생성 (다시 렌더링돼도 바뀌지 않음)
  const [tiles] = useState<Tile[]>(() =>
    Array.from({ length: columns * rows }, (_, id) => ({ id, colors: randomPalette() }))
  );
  // 강조 팔레트 위치: 위쪽 절반, 가장자리는 피해서 랜덤
  const [spot] = useState(() => ({
    col: 1 + Math.floor(Math.random() * Math.max(1, columns - 2)),
    row: 1 + Math.floor(Math.random() * Math.max(1, Math.floor(rows / 2) - 1)),
    tilt: (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 5),
  }));

  return (
    <div
      className={`palette-mosaic${className ? ` ${className}` : ""}`}
      style={{ ["--mosaic-columns" as string]: columns }}
      aria-hidden="true"
    >
      <div className="mosaic-grid">
        {tiles.map((tile) => (
          <div key={tile.id} className="mosaic-tile">
            {tile.colors.map((hex, i) => (
              <span key={i} className="mosaic-color" style={{ backgroundColor: hex }} />
            ))}
          </div>
        ))}
      </div>

      {featured && (
        <div
          className="mosaic-featured"
          style={{
            ["--spot-col" as string]: spot.col,
            ["--spot-row" as string]: spot.row,
            ["--spot-tilt" as string]: `${spot.tilt.toFixed(1)}deg`,
          }}
        >
          {featured.map((hex, i) => (
            <span key={i} className="mosaic-color" style={{ backgroundColor: hex }} />
          ))}
        </div>
      )}
    </div>
  );
}
