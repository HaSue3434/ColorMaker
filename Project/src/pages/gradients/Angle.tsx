import { useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import "../../styles/gradients/controller.css";

const MIN = 0;
const MAX = 360;
const PRESETS = [0, 45, 90, 135, 180, 225, 270, 315];

const clamp = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v)));

interface AngleProps {
  value: number;
  onChange: (angle: number) => void;
}

export default function Angle({ value, onChange }: AngleProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<string | null>(null); // 입력 중인 글자
  const percent = ((value - MIN) / (MAX - MIN)) * 100;

  // 포인터 위치 → 각도
  const angleFromPointer = (clientX: number) => {
    const rect = barRef.current!.getBoundingClientRect();
    return clamp(MIN + ((clientX - rect.left) / rect.width) * (MAX - MIN));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    onChange(angleFromPointer(e.clientX));
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    onChange(angleFromPointer(e.clientX));
  };

  // 키보드 ← → 로도 조절
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange(clamp(value + 1));
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange(clamp(value - 1));
  };

  const commitDraft = () => {
    if (draft === null) return;
    const n = parseInt(draft.replace(/[^\d-]/g, ""), 10);
    if (!Number.isNaN(n)) onChange(clamp(n));
    setDraft(null);
  };

  return (
    <>
        <p className="label">Angle</p>
        <div className="controller">
                <div className="range flex">
                    <input
                      type="text"
                      className="input-angle"
                      value={draft ?? `${value}°`}
                      onFocus={(e) => {
                        setDraft(String(value));
                        requestAnimationFrame(() => e.target.select());
                      }}
                      onChange={(e) => setDraft(e.target.value)}
                      onBlur={commitDraft}
                      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                    />
                    <div
                      className="range-bar"
                      ref={barRef}
                      role="slider"
                      tabIndex={0}
                      aria-label="Angle"
                      aria-valuemin={MIN}
                      aria-valuemax={MAX}
                      aria-valuenow={value}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onKeyDown={handleKeyDown}
                    >
                        <div className="bar">
                            <div className="bar-fill" style={{ width: `${percent}%` }}></div>
                            <div className="bar-thumb" style={{ left: `${percent}%` }}></div>
                        </div>
                    </div>
                </div>
                  
                <div className="range-step flex">
                    {PRESETS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          className={`step-btn${value === a ? " active" : ""}`}
                          onClick={() => onChange(a)}
                        >
                          {a}°
                        </button>
                    ))}
                </div>
        </div>
    </>
  );
}