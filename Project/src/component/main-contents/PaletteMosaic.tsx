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

/* ── 움직임 설정 ───────────────────────────────────────── */
/** 처음 출발 속도 (px/s) */
const START_SPEED = 480;
/** 계속 흐르는 속도 (px/s) */
const LOOP_SPEED = 38;
/** 출발 속도 → 흐르는 속도로 줄어드는 빠르기 (클수록 빨리 줄어듦, 약 2초에 걸쳐 감속) */
const SLOW_DOWN = 1;
/** 강조 팔레트 열이 자리 잡는 시간 (ms) */
const FEATURED_SETTLE_MS = 800;
/** 화면 밖 위 / 아래에 미리 만들어 둘 칸 수 (보이기 직전에 생성) */
const BUFFER_ROWS = 1;
/** 격자가 위쪽에서 잘려 시작하는 정도 (팔레트 높이 대비) */
const TOP_CUT = 0.35;

/** t초 동안 이동한 거리: 출발 속도에서 흐르는 속도로 부드럽게 감속 (멈추지 않음) */
const travelled = (t: number) =>
  LOOP_SPEED * t + ((START_SPEED - LOOP_SPEED) * (1 - Math.exp(-SLOW_DOWN * t))) / SLOW_DOWN;

/** 강조 팔레트 칸이 자리에 도착할 때까지 움직이는 거리 */
const ENTRY_DISTANCE = travelled(FEATURED_SETTLE_MS / 1000);

/** 열 하나: start번 칸부터의 팔레트 (보이는 칸 + 여유 칸만) */
interface Column {
  start: number;
  tiles: string[][];
}

interface Metrics {
  height: number;
  tileH: number;
  step: number;
  cols: number;
}

/** CSS 변수(px) 읽기 */
const readPx = (el: HTMLElement, name: string, fallback: number) =>
  parseFloat(getComputedStyle(el).getPropertyValue(name)) || fallback;

/** 강조 팔레트 열 위치 (열이 적으면 안쪽으로) */
const getSpotCol = (featuredCol: number, cols: number) =>
  Math.min(featuredCol, Math.max(0, cols - 2));

/** 지금 보여야 하는 칸 범위 [start, end) */
const visibleRange = (y: number, m: Metrics) => {
  const top = -y + m.tileH * TOP_CUT; // 화면 맨 위가 열 안에서 어디인지
  return {
    start: Math.floor(top / m.step) - BUFFER_ROWS,
    end: Math.ceil((top + m.height) / m.step) + BUFFER_ROWS,
  };
};

/** 범위에 맞춰 칸 정리: 화면을 벗어난 칸은 버리고, 새로 들어올 칸만 생성 */
const fitColumn = (col: Column | undefined, start: number, end: number): Column => {
  if (col && col.start === start && col.start + col.tiles.length === end) return col;
  const tiles: string[][] = [];
  for (let i = start; i < end; i++) {
    const kept = col && i >= col.start && i < col.start + col.tiles.length;
    tiles.push(kept ? col.tiles[i - col.start] : randomPalette());
  }
  return { start, tiles };
};

/**
 * 메인 페이지 전용: 랜덤 팔레트가 영역을 빈틈없이 채우고, 하나가 기울어져 떠 있는 장식
 * - 화면에 보이는 칸(+위아래 1칸)만 만들고, 들어오기 직전에 새 팔레트를 생성 / 나간 칸은 제거
 * - 페이지에 들어오면 열이 번갈아 위 / 아래로 빠르게 움직이다 천천히 계속 흐름 (멈춤 없음)
 * - 강조 팔레트가 있는 열은 2초 동안 자리 잡은 뒤 멈춤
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
  const [columns, setColumns] = useState<Column[]>([]);
  const hasFeatured = Boolean(featured);
  /** 강조 팔레트 열이 자리 잡았는지 (자리 잡으면 밑 칸 요소를 아예 없앰) */
  const [settled, setSettled] = useState(false);
  const featuredRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), FEATURED_SETTLE_MS);
    return () => clearTimeout(timer);
  }, []);

  // 강조 팔레트가 나타날 때: 팔레트 크기에서 시작해 커지면서 기울어지고 그림자가 생김
  // (Web Animations API → CSS 애니메이션 설정과 상관없이 항상 동작)
  useEffect(() => {
    const el = featuredRef.current;
    const root = rootRef.current;
    if (!settled || !el || !root) return;
    const tilt = `${featuredTilt}deg`;
    const at = (scale: number, rotate = tilt) => `translate(-50%, -50%) rotate(${rotate}) scale(${scale})`;
    // 공 튕기듯: 칸 크기 → 크게 튀어나옴 → 살짝 작아짐 → 조금 커짐 → 원래 크기
    const animation = el.animate(
      [
        {
          offset: 0,
          width: `${readPx(root, "--mosaic-tile-w", 120)}px`,
          height: `${readPx(root, "--mosaic-tile-h", 54)}px`,
          borderWidth: "0px",
          boxShadow: "0 0 0 rgba(18, 18, 18, 0)",
          transform: at(1, "0deg"),
          easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
        },
        { offset: 0.35, transform: at(1.25), easing: "ease-in-out" },
        { offset: 0.55, transform: at(0.92), easing: "ease-in-out" },
        { offset: 0.72, transform: at(1.08), easing: "ease-in-out" },
        { offset: 0.86, transform: at(0.98), easing: "ease-in-out" },
        { offset: 1, transform: at(1) },
      ],
      { duration: 800 },
    );
    return () => animation.cancel();
  }, [settled, featuredTilt]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let metrics: Metrics | null = null;
    /** 지금 그려진 범위 (매 프레임 비교해서 바뀔 때만 다시 그림) */
    let ranges: string[] = [];

    // 영역 / 팔레트 크기 (창 크기가 바뀔 때만 다시 계산)
    const measure = () => {
      const tileW = readPx(el, "--mosaic-tile-w", 120);
      const tileH = readPx(el, "--mosaic-tile-h", 54);
      const gap = readPx(el, "--mosaic-gap", 10);
      metrics = {
        height: el.clientHeight,
        tileH,
        step: tileH + gap,
        // 왼쪽이 반 칸 잘려 시작하므로 한 칸 더
        cols: Math.ceil((el.clientWidth + tileW * 0.5) / (tileW + gap)) + 1,
      };
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const m = metrics;
      if (!m || m.height === 0) return;

      const t = (now - start) / 1000;
      const spotCol = hasFeatured ? getSpotCol(featuredCol, m.cols) : -1;

      // 열마다 위치 계산
      const offsets = Array.from({ length: m.cols }, (_, c) => {
        const dir = c % 2 === 0 ? -1 : 1; // 1열 위로, 2열 아래로, 3열 위로 ...
        // 강조 팔레트 열도 똑같이 흐름 — 단, 2초 뒤 강조 칸이 정확히 제자리에 오도록 출발 위치만 다름
        if (c === spotCol) return dir * (travelled(t) - ENTRY_DISTANCE);
        return dir * travelled(t);
      });

      // 위치 적용 (React 렌더 없이 직접)
      el.querySelectorAll<HTMLElement>(".mosaic-column").forEach((col, c) => {
        col.style.transform = `translateY(${(offsets[c] ?? 0).toFixed(2)}px)`;
      });

      // 보이는 칸 범위가 바뀐 열이 있을 때만 다시 그림 (칸 생성 / 제거)
      const next = offsets.map((y) => visibleRange(y, m));
      const keys = next.map((r) => `${r.start}:${r.end}`);
      if (keys.length === ranges.length && keys.every((k, i) => k === ranges[i])) return;
      ranges = keys;
      setColumns((prev) => next.map((r, c) => fitColumn(prev[c], r.start, r.end)));
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [hasFeatured, featuredCol]);

  const spotCol = getSpotCol(featuredCol, columns.length);

  return (
    <div
      ref={rootRef}
      className={`palette-mosaic${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <div className="mosaic-grid">
        {columns.map((col, c) => {
          const isFeaturedColumn = hasFeatured && c === spotCol;
          return (
            <div key={c} className={`mosaic-column${isFeaturedColumn ? " is-featured-column" : ""}`}>
              {col.tiles.map((colors, i) => {
                const row = col.start + i;
                // 강조 팔레트 밑 칸: 자리 잡은 뒤엔 요소 자체를 그리지 않음
                // 강조 칸: 도착 전엔 강조 팔레트 색, 도착하면 강조 팔레트가 떠오르고 이 칸은 일반 팔레트로 계속 흐름
                const isSpot = isFeaturedColumn && row === featuredRow && !settled;
                return (
                  <div
                    key={row}
                    className="mosaic-tile"
                    style={{ ["--row" as string]: row }}
                  >
                    {(isSpot && featured ? featured : colors).map((hex, k) => (
                      <span key={k} className="mosaic-color" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {featured && settled && (
        <div
          ref={featuredRef}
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
