import { useEffect, useRef, useState } from "react";
import { randomPalette } from "./randomPalette";
import "../../styles/main/paletteMosaic.css";

interface PaletteMosaicProps {
  /** 기울어져 떠 있는 강조 팔레트 ("#RRGGBB" 5개). 없으면 표시 안 함 */
  featured?: string[];
  /** 강조 팔레트가 놓일 칸 (0부터, 왼쪽 위 기준) — 항상 이 자리 */
  featuredCol?: number;
  featuredRow?: number;
  /** 강조 팔레트 기울기 (deg) */
  featuredTilt?: number;
  className?: string;
}

/** 열이 움직일 때 빈 곳이 안 보이도록 위 / 아래에 더 깔아 두는 칸 수 (CSS --mosaic-pad 와 같게) */
const PAD = 6;

/** CSS 변수(px) 읽기 */
const readPx = (el: HTMLElement, name: string, fallback: number) =>
  parseFloat(getComputedStyle(el).getPropertyValue(name)) || fallback;

/**
 * 메인 페이지 전용: 랜덤 팔레트가 영역을 빈틈없이 채우고, 하나가 기울어져 떠 있는 장식
 * - 영역 크기에 맞춰 팔레트 개수를 자동으로 계산 (창 크기가 바뀌면 다시 계산)
 * - 페이지에 들어올 때마다 팔레트 색이 바뀌고, 열이 번갈아 위 / 아래로 빠르게 움직이며 자리 잡은 뒤
 *   계속 천천히 흐름 (강조 팔레트가 있는 열은 멈춰 있음)
 *
 * <PaletteMosaic featured={["#F4F4F4", "#181818", "#E46344", "#AC1DFF", "#E4E4E4"]} />
 */
export default function PaletteMosaic({
  featured,
  featuredCol = 3,
  featuredRow = 2,
  featuredTilt = 6,
  className = "",
}: PaletteMosaicProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  /** columns[열][칸] = 팔레트 색 5개 */
  const [columns, setColumns] = useState<string[][][]>([]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => {
      const tileW = readPx(el, "--mosaic-tile-w", 120);
      const tileH = readPx(el, "--mosaic-tile-h", 54);
      const gap = readPx(el, "--mosaic-gap", 10);
      // 왼쪽 / 위쪽이 조금 잘려 시작하므로 그만큼 한 칸씩 더
      const cols = Math.ceil((el.clientWidth + tileW * 0.5) / (tileW + gap)) + 1;
      const rows = Math.ceil((el.clientHeight + tileH * 0.35) / (tileH + gap)) + 1 + PAD * 2;

      // 이미 만든 팔레트는 그대로 두고 모자란 열 / 칸만 추가 (창 크기가 바뀌어도 색이 안 바뀜)
      setColumns((prev) => {
        if (prev.length >= cols && prev.every((c) => c.length >= rows)) return prev;
        return Array.from({ length: Math.max(cols, prev.length) }, (_, c) => {
          const col = prev[c] ?? [];
          return col.length >= rows
            ? col
            : [...col, ...Array.from({ length: rows - col.length }, () => randomPalette())];
        });
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 강조 팔레트 칸 (칸 수가 적으면 안쪽으로)
  const spotCol = Math.min(featuredCol, Math.max(0, columns.length - 2));

  return (
    <div
      ref={rootRef}
      className={`palette-mosaic${className ? ` ${className}` : ""}`}
      style={{ ["--mosaic-pad" as string]: PAD }}
      aria-hidden="true"
    >
      <div className="mosaic-grid">
            {columns.map((tiles, c) => {
                const isFeaturedColumn = Boolean(featured) && c === spotCol;
                // 계속 흐르는 열은 같은 팔레트를 두 번 이어 붙여 끊김 없이 반복
                const looped = isFeaturedColumn ? tiles : [...tiles, ...tiles];
                return (
                    <div
                      key={c}
                      className={`mosaic-column${isFeaturedColumn ? " is-featured-column" : ""}`}
                      style={{ ["--column-rows" as string]: tiles.length }}
                    >
                        {looped.map((colors, r) => (
                          <div
                            key={r}
                            // 강조 팔레트가 놓이는 칸: 움직이는 동안엔 보이고, 자리 잡으면 숨김 (뒤에 겹쳐 보이지 않게)
                            className={`mosaic-tile${isFeaturedColumn && r === featuredRow + PAD ? " is-under-featured" : ""}`}
                          >
                            {colors.map((hex, i) => (
                              <span key={i} className="mosaic-color" style={{ backgroundColor: hex }} />
                            ))}
                          </div>
                        ))}
                    </div>
                );
            })}
        </div>

      {featured && (
        <div
          className="mosaic-featured"
          style={{
            ["--spot-col" as string]: spotCol,
            ["--spot-row" as string]: featuredRow,
            ["--spot-tilt" as string]: `${featuredTilt}deg`,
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
