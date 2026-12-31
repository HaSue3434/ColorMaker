import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { randomPalette } from "../../utils/randomPalette";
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
const START_SPEED = 960;
/** 계속 흐르는 속도 (px/s) */
const LOOP_SPEED = 52;
/** 출발 속도 → 흐르는 속도로 줄어드는 빠르기 (클수록 빨리 줄어듦, 약 2초에 걸쳐 감속) */
const SLOW_DOWN = 2;
/** 강조 팔레트 열이 자리 잡는 시간 (ms) */
const FEATURED_SETTLE_MS = 800;
/** 화면 밖 위 / 아래에 미리 만들어 둘 칸 수 (보이기 직전에 생성) */
const BUFFER_ROWS = 1;
/** 격자가 위쪽에서 잘려 시작하는 정도 (팔레트 높이 대비) */
const TOP_CUT = 0.35;

/** t초 동안 이동한 거리: 출발 속도에서 흐르는 속도로 부드럽게 감속 (멈추지 않음) */
const travelled = (t: number) =>
  LOOP_SPEED * t + ((START_SPEED - LOOP_SPEED) * (1 - Math.exp(-SLOW_DOWN * t))) / SLOW_DOWN;

/** t초일 때 속도 (px/s) */
const speedAt = (t: number) => LOOP_SPEED + (START_SPEED - LOOP_SPEED) * Math.exp(-SLOW_DOWN * t);

/** 0→1 부드럽게 (시작 / 끝 속도 0) */
const smooth = (p: number) => {
  const x = Math.min(1, Math.max(0, p));
  return x * x * (3 - 2 * x);
};

/** 다시 시작할 때 지금 속도에서 빠른 속도로 이어지는 시간 (초) — 갑자기 튀지 않게 */
const BLEND = 0.4;

/** 다시 시작한 뒤 t초 동안 이동한 거리: 처음엔 직전 속도(v0)로 이어서 → 처음 애니메이션 움직임으로 */
const replayTravelled = (t: number, v0: number) => {
  const w = smooth(t / BLEND);
  return v0 * t * (1 - w) + travelled(t) * w;
};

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
  /** 강조 팔레트 색이 바뀌었는지 비교용 */
  const featuredKey = featured?.join(",") ?? "";
  /** 색이 바뀔 때마다 1씩 증가 (같은 색으로 다시 돌아와도 새로 시작) */
  const [run, setRun] = useState(0);
  const [prevKey, setPrevKey] = useState(featuredKey);
  if (prevKey !== featuredKey) {
    setPrevKey(featuredKey);
    setRun((n) => n + 1);
  }
  /** 자리 잡고 떠 있는 강조 팔레트 (색 + 몇 번째 실행에서 떴는지) */
  const [floating, setFloating] = useState<{ run: number; colors: string[] } | null>(null);
  /** 지금 강조 팔레트가 떠 있는지 (색이 바뀌면 자동으로 false → 다시 처음 애니메이션) */
  const settled = floating !== null && floating.run === run;
  /** 사라지는 애니메이션이 끝난 강조 팔레트 */
  const [exitedRun, setExitedRun] = useState<number | null>(null);
  /** 이전 강조 팔레트: 색이 바뀌면 칸 크기로 줄어들며 사라짐 */
  const leaving = floating !== null && !settled && exitedRun !== floating.run;
  /** 강조 팔레트 요소 상태: 떠오름 / 사라지는 중 / 없음 */
  const phase = settled ? "in" : leaving ? "out" : null;
  /** 강조 팔레트가 될 칸 번호 (색이 바뀔 때마다 새로 정함) */
  const [spotRow, setSpotRow] = useState(featuredRow);
  /** 처음 애니메이션 다시 시작 요청 (색이 바뀌면 true) */
  const replayRef = useRef(true);
  /** 지금 강조 칸에 칠해진 색 / 칸 번호 / 떠 있는지 (매 프레임 계산에서 읽음) */
  const nextColorsRef = useRef<string[] | undefined>(featured);
  const spotColorsRef = useRef<string[] | undefined>(undefined);
  const spotRowRef = useRef(featuredRow);
  const settledRef = useRef(false);
  const featuredRef = useRef<HTMLDivElement>(null);
  /** 강조 팔레트에 지금 걸려 있는 애니메이션 (중간에 바뀌어도 그 상태에서 이어가기 위해) */
  const animRef = useRef<Animation | null>(null);

  // 강조 팔레트 색이 바뀌면(처음 포함): 열 움직임을 처음부터 다시 → 2초 뒤 새 강조 팔레트가 뜸
  useEffect(() => {
    if (!featuredKey) return;
    nextColorsRef.current = featuredKey.split(",");
    replayRef.current = true;
    const timer = setTimeout(
      () => setFloating({ run, colors: featuredKey.split(",") }),
      FEATURED_SETTLE_MS,
    );
    return () => clearTimeout(timer);
  }, [featuredKey, run]);

  useEffect(() => {
    settledRef.current = settled;
  }, [settled]);

  // 강조 팔레트 애니메이션
  // - 떠오를 때: 칸 크기에서 공 튕기듯 통 튀어나옴
  // - 사라질 때: 지금 모습 그대로에서(튀어나오는 중이어도) 옆 팔레트 크기로 줄어든 뒤 사라짐
  // (Web Animations API → CSS 애니메이션 설정과 상관없이 항상 동작)
  const floatingRun = floating?.run;
  // 그리기 전에 시작해야 한 프레임 동안 큰 모습이 번쩍 보이지 않음 → useLayoutEffect
  useLayoutEffect(() => {
    const el = featuredRef.current;
    const root = rootRef.current;
    if (!phase || !el || !root) return;
    const tilt = `${featuredTilt}deg`;
    const at = (scale: number, rotate = tilt) => `translate(-50%, -50%) rotate(${rotate}) scale(${scale})`;
    const tile = {
      width: `${readPx(root, "--mosaic-tile-w", 120)}px`,
      height: `${readPx(root, "--mosaic-tile-h", 54)}px`,
      borderWidth: "0px",
      boxShadow: "0 0 0 rgba(18, 18, 18, 0)",
    };

    if (phase === "in") {
      animRef.current?.cancel();
      animRef.current = el.animate(
        [
          { offset: 0, ...tile, transform: at(1, "0deg"), easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" },
          { offset: 0.35, transform: at(1.25), easing: "ease-in-out" },
          { offset: 0.55, transform: at(0.92), easing: "ease-in-out" },
          { offset: 0.72, transform: at(1.08), easing: "ease-in-out" },
          { offset: 0.86, transform: at(0.98), easing: "ease-in-out" },
          { offset: 1, transform: at(1) },
        ],
        { duration: 800 },
      );
      return;
    }

    // 사라질 때: 지금 보이는 모습에서 출발 (튀어나오는 도중에 바뀌어도 끊기지 않음)
    // 사라질 때: 지금 모습 그대로 서서히 사라짐 (튀어나오는 도중이면 그 모습에서 멈춘 채로)
    const cs = getComputedStyle(el);
    const from = {
      width: cs.width,
      height: cs.height,
      borderWidth: cs.borderTopWidth,
      boxShadow: cs.boxShadow,
      transform: cs.transform,
      opacity: cs.opacity,
    };
    animRef.current?.cancel();
    const endRun = floatingRun ?? null;
    const animation = el.animate([from, { ...from, opacity: 0 }], {
      duration: 100,
      easing: "ease-out",
      fill: "forwards",
    });
    animation.onfinish = () => setExitedRun(endRun);
    animRef.current = animation;
  }, [phase, floatingRun, featuredTilt]);

  // 화면에서 빠질 때 애니메이션 정리
  useEffect(() => () => animRef.current?.cancel(), []);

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
    /** 마지막 프레임의 열 위치 (다시 시작할 때 이 위치에서 이어서 출발 → 튀지 않음) */
    let lastOffsets: number[] = [];
    /** 지금 진행 중인 처음 애니메이션 */
    let run = { start: performance.now(), from: [] as number[], extra: 0, v0: START_SPEED };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const m = metrics;
      if (!m || m.height === 0) return;
      const spotCol = hasFeatured ? getSpotCol(featuredCol, m.cols) : -1;

      // 처음 애니메이션 (다시) 시작: 지금 위치에서 출발
      if (replayRef.current) {
        replayRef.current = false;
        const from = Array.from({ length: m.cols }, (_, c) => lastOffsets[c] ?? 0);
        // 직전 속도에서 이어서 출발 (애니메이션 도중에 눌러도 툭 튀지 않음)
        const v0 = lastOffsets.length ? speedAt((now - run.start) / 1000) : START_SPEED;
        let extra = 0;
        if (spotCol >= 0) {
          // 아직 자리 잡기 전이었으면: 오던 강조 칸은 그 색 그대로 일반 칸이 되어 계속 흐름
          const oldRow = spotRowRef.current;
          const oldColors = spotColorsRef.current;
          if (!settledRef.current && oldColors) {
            setColumns((prev) =>
              prev.map((col, c) => {
                const i = oldRow - col.start;
                if (c !== spotCol || i < 0 || i >= col.tiles.length) return col;
                return { ...col, tiles: col.tiles.map((t, k) => (k === i ? oldColors : t)) };
              }),
            );
          }
          // 2초 뒤 강조 자리에 정확히 도착할 칸을 고르고, 남는 거리만큼 살짝 보정
          const dir = spotCol % 2 === 0 ? -1 : 1;
          const y0 = from[spotCol];
          const row = Math.round(featuredRow - (y0 + dir * ENTRY_DISTANCE) / m.step);
          const distance = dir * (featuredRow * m.step - row * m.step - y0);
          extra = distance - ENTRY_DISTANCE;
          spotRowRef.current = row;
          spotColorsRef.current = nextColorsRef.current;
          setSpotRow(row);
        }
        run = { start: now, from, extra, v0 };
      }

      const t = (now - run.start) / 1000;
      // 보정은 시작 / 끝 속도 0 으로 부드럽게
      const eased = smooth(t / (FEATURED_SETTLE_MS / 1000));
      const moved = replayTravelled(t, run.v0);

      // 열마다 위치 계산: 빠르게 출발 → 천천히 계속 흐름
      const offsets = Array.from({ length: m.cols }, (_, c) => {
        const dir = c % 2 === 0 ? -1 : 1; // 1열 위로, 2열 아래로, 3열 위로 ...
        const base = run.from[c] ?? 0;
        // 강조 팔레트 열도 똑같이 흐름 — 단, 2초 뒤 강조 칸이 정확히 제자리에 오도록 보정
        if (c === spotCol) return base + dir * (moved + run.extra * eased);
        return base + dir * moved;
      });
      lastOffsets = offsets;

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
  }, [hasFeatured, featuredCol, featuredRow]);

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
                const isSpot = isFeaturedColumn && row === spotRow && !settled;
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

      {/* 강조 팔레트: 자리 잡으면 통 튀어나오고, 색이 바뀌면 같은 요소가 줄어들며 사라짐 */}
      {floating && phase && (
        <div
          key={floating.run}
          ref={featuredRef}
          className="mosaic-featured"
          style={{
            ["--spot-col" as string]: spotCol,
            ["--spot-row" as string]: featuredRow,
            ["--spot-tilt" as string]: `${featuredTilt}deg`,
          }}
        >
          {floating.colors.map((hex, i) => (
            <span key={i} className="mosaic-color" style={{ backgroundColor: hex }} />
          ))}
        </div>
      )}
    </div>
  );
}
