import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "../../styles/gradients/controller.css";

import Cancel from "../../assets/icons/color-cancel.svg?react"
import AddStop from "../../assets/icons/Add-stop.svg?react"

export interface GradientStop {
  id: number;
  color: string;    // #RRGGBB
  position: number; // 0 ~ 100
}

interface ColorStopProps {
  stops: GradientStop[];
  onChange: (stops: GradientStop[]) => void;
  max?: number;
  min?: number;
}

let nextId = 100;

const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, Math.round(v)));
const isHex = (v: string) => /^#?[0-9a-f]{6}$/i.test(v.trim());
const normalizeHex = (v: string) => "#" + v.trim().replace("#", "").toUpperCase();

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (rgb: number[]) =>
  "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

const sortStops = (stops: GradientStop[]) => [...stops].sort((a, b) => a.position - b.position);

/** 위치(0~100)의 색 계산 → 새 스탑 색으로 사용 */
function colorAt(stops: GradientStop[], position: number) {
  const s = sortStops(stops);
  if (position <= s[0].position) return s[0].color;
  const last = s[s.length - 1];
  if (position >= last.position) return last.color;
  for (let i = 0; i < s.length - 1; i++) {
    const a = s[i];
    const b = s[i + 1];
    if (position >= a.position && position <= b.position) {
      const t = (position - a.position) / (b.position - a.position || 1);
      const ca = hexToRgb(a.color);
      const cb = hexToRgb(b.color);
      return rgbToHex(ca.map((v, k) => v + (cb[k] - v) * t));
    }
  }
  return last.color;
}

export default function ColorStop({ stops, onChange, max = 6, min = 2 }: ColorStopProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<number | null>(stops[0]?.id ?? null);

  const trackGradient = `linear-gradient(90deg, ${sortStops(stops)
    .map((s) => `${s.color} ${s.position}%`)
    .join(", ")})`;

  const update = (id: number, patch: Partial<GradientStop>) =>
    onChange(stops.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const remove = (id: number) => {
    if (stops.length <= min) return;
    const rest = stops.filter((s) => s.id !== id);
    onChange(rest);
    if (activeId === id) setActiveId(rest[0].id);
  };

  const add = (position?: number) => {
    if (stops.length >= max) return;
    let pos = position;
    if (pos === undefined) {
      // 가장 넓은 구간 가운데에 추가
      const s = sortStops(stops);
      let gap = -1;
      for (let i = 0; i < s.length - 1; i++) {
        const g = s[i + 1].position - s[i].position;
        if (g > gap) {
          gap = g;
          pos = (s[i].position + s[i + 1].position) / 2;
        }
      }
    }
    const id = nextId++;
    const p = clamp(pos ?? 50);
    onChange([...stops, { id, color: colorAt(stops, p), position: p }]);
    setActiveId(id);
  };

  /* 트랙 드래그 */
  const posFromPointer = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    return clamp(((clientX - rect.left) / rect.width) * 100);
  };

  const handleDown = (id: number) => (e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setActiveId(id);
  };

  const handleMove = (id: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    update(id, { position: posFromPointer(e.clientX) });
  };

  return (
    <>
      <p className="label">
        Color Stop {stops.length}/{max}
      </p>

      <div className="controller">
        {/* 트랙: 빈 곳 클릭하면 스탑 추가 */}
        <div
          className="stop-track"
          ref={trackRef}
          style={{ background: trackGradient }}
          onPointerDown={(e) => add(posFromPointer(e.clientX))}
        >
          {stops.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`stop-handle${activeId === s.id ? " active" : ""}`}
              style={{ left: `${s.position}%`, "--stop-color": s.color } as CSSProperties}
              onPointerDown={handleDown(s.id)}
              onPointerMove={handleMove(s.id)}
              aria-label={`${s.color} ${s.position}%`}
            />
          ))}
        </div>

        {/* 목록 */}
        <div className="stop-list">
          {stops.map((s) => (
            <div
              key={s.id}
              className={`stop-item${activeId === s.id ? " active" : ""}`}
              onClick={() => setActiveId(s.id)}
            >
              <label className="stop-swatch" style={{ background: s.color }}>
                <input
                  type="color"
                  value={s.color}
                  onChange={(e) => update(s.id, { color: e.target.value.toUpperCase() })}
                />
              </label>

              <input
                key={s.color}
                className="stop-hex"
                defaultValue={s.color}
                maxLength={7}
                spellCheck={false}
                onBlur={(e) => {
                  if (isHex(e.target.value)) update(s.id, { color: normalizeHex(e.target.value) });
                  else e.target.value = s.color;
                }}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />

              <div className="stop-pos">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={s.position}
                  onChange={(e) => update(s.id, { position: clamp(Number(e.target.value)) })}
                />
                <span>%</span>
              </div>

              <button
                type="button"
                className="stop-remove"
                disabled={stops.length <= min}
                onClick={(e) => {
                  e.stopPropagation();
                  remove(s.id);
                }}
                aria-label="스탑 삭제"
              >
                <Cancel/>
              </button>
            </div>
            ))}
            <div className="add-box">
            {stops.length < max && (
              <button type="button" className="stop-add" onClick={() => add()}>
                  <AddStop/>
                  <p>Add Stop</p>
              </button>
            )}
            </div>    
        </div>
      </div>
    </>
  );
}