import { Link } from "react-router-dom";
import { useRef, useState,useEffect } from "react";

import "../../common.css";
import "../../styles/create/colorpickerPanel.css";

import CopyWhite from "../../assets/Icons/copy_white.svg?react"
import CopyBlack from "../../assets/Icons/copy_black.svg?react"
import DropdownArrow from "../../assets/Icons/dropdown-tag.svg?react";
import Reset from "../../assets/Icons/return.svg?react";
import RightArrow from "../../assets/Icons/RightArrow.svg?react";

import { useCopyHex } from "../../hooks/useCopyHex";
import { usePointerDrag } from "../../hooks/usePointerDrag";
import { useAnimatedPresence } from "../../hooks/useAnimatedPresence";
import {
  clamp,
  formatColor,
  hexToHsl,
  hexToHsv,
  hexToRgb,
  hslToHex,
  hsvToHex,
  levelToLightness,
  lightnessToLevel,
  parseColor,
  shadeOf,
  SHADE_LEVELS,
  type ColorFormat,
  type HSV,
} from "../../utils/color";

type GradientType = "linear" | "radial";

interface ColorPickerRightPanelProps {
  /** 현재 선택된 색상 (# 없는 6자리 HEX) */
  hex: string;
  /** 현재 선택된 색상의 투명도 (0~1) */
  alpha: number;
  /** 패널에서 색상이 바뀌면 호출 → create.tsx의 해당 색상만 변경 */
  onChange: (hex: string, alpha: number) => void;
  /** 그라디언트 시작 색 (메인 포인트, CSS 색상 문자열) */
  gradientFrom: string;
  /** 그라디언트 끝 색 (서브 포인트, CSS 색상 문자열) */
  gradientTo: string;
}

const FORMATS: ColorFormat[] = ["hex", "rgb", "hsl"];

// Brightness
// 슬라이더 위치(0~1) ↔ 현재 색상의 단계(900 → 100)
// 스와치 6칸은 슬라이더를 따라 밀림 : 0% → 900~400, 100% → 600~100
const SWATCH_COUNT = 6;
const LEVEL_DARK = 900;
const LEVEL_LIGHT = 100;
const FIRST_LEVEL_SHIFT = 300;
const TRACK_LEVELS = SHADE_LEVELS.filter((lv) => lv >= LEVEL_LIGHT);

const levelToPos = (level: number) =>
  clamp((LEVEL_DARK - level) / (LEVEL_DARK - LEVEL_LIGHT));
const posToLevel = (pos: number) =>
  LEVEL_DARK - pos * (LEVEL_DARK - LEVEL_LIGHT);

/** 방향키로 슬라이더 조작 (Shift = 10배) */
function arrowDelta(
  e: { key: string; shiftKey: boolean },
  step: number
) {
  const s = e.shiftKey ? step * 10 : step;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") return s;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") return -s;
  return 0;
}

export default function ColorPickerRightPanel({
  hex,
  alpha,
  onChange,
  gradientFrom,
  gradientTo,
}: ColorPickerRightPanelProps) {
  // ----- HSV 상태 (회색/검정에서도 Hue 위치를 유지하기 위해 패널 내부에 보관) -----
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(hex));
  const [syncedHex, setSyncedHex] = useState(hex);

  // Brightness Reset 기준 명도 (Brightness 외의 조작으로 색이 바뀌면 갱신)
  const [brightnessBase, setBrightnessBase] = useState(hex);
  const [brightnessHex, setBrightnessHex] = useState<string | null>(null);

  // 색이 바뀌면 (왼쪽 color 클릭, HEX 입력 등) HSV를 다시 계산
  if (hex !== syncedHex) {
    setSyncedHex(hex);
    if (hsvToHex(hsv) !== hex) setHsv(hexToHsv(hex));
    if (hex !== brightnessHex) setBrightnessBase(hex);
  }

  const updateHsv = (next: HSV) => {
    setHsv(next);
    onChange(hsvToHex(next), alpha);
  };

  // ----- 1. 2D 캔버스 (x = 채도, y = 명도) -----
  const canvasDrag = usePointerDrag<HTMLDivElement>((x, y) =>
    updateHsv({ h: hsv.h, s: x, v: 1 - y })
  );

  // ----- 2. Hue -----
  const hueDrag = usePointerDrag<HTMLDivElement>((x) =>
    updateHsv({ ...hsv, h: x * 360 })
  );

  // ----- 3. Alpha -----
  const alphaDrag = usePointerDrag<HTMLDivElement>((x) =>
    onChange(hex, Math.round(x * 100) / 100)
  );

  const { r, g, b } = hexToRgb(hex);
  const pureHue = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  // ----- 4. 포맷 선택 + 입력 -----
  const [format, setFormat] = useState<ColorFormat>("hex");
  const {
    ref: formatListRef,
    isOpen: isFormatOpen,
    isMounted: isFormatMounted,
    isVisible: isFormatVisible,
    dataState: formatState,
    toggle: toggleFormat,
    close: closeFormat,
  } = useAnimatedPresence<HTMLUListElement>();
  const formatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFormatOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (formatRef.current && !formatRef.current.contains(e.target as Node)) closeFormat();
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closeFormat();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFormatOpen, closeFormat]);
  const formatted = formatColor(hex, alpha, format);
  const [draft, setDraft] = useState<string | null>(null);
  const { copyHex } = useCopyHex();

  const commitDraft = () => {
    if (draft === null) return;
    const parsed = parseColor(draft);
    if (parsed) onChange(parsed.hex, parsed.alpha);
    setDraft(null);
  };

  // ----- 5. Brightness (2D 캔버스 / 스와치 / 슬라이더 모두 연동) -----
  // 드래그 중에는 시작 시점의 색조·채도를 고정해 색이 틀어지지 않게 함
  const brightnessHsRef = useRef<{ h: number; s: number } | null>(null);

  const applyLightness = (l: number) => {
    const base = brightnessHsRef.current ?? hexToHsl(hex);
    const next = hslToHex({ h: base.h, s: base.s, l });
    // 회색처럼 채도가 0일 때도 Hue 위치가 튀지 않도록 기존 Hue 유지
    setHsv({ ...hexToHsv(next), h: hsv.h });
    setBrightnessHex(next);
    onChange(next, alpha);
  };
  const applyLevel = (level: number) => applyLightness(levelToLightness(level));

  // Reset: Brightness로 바꾸기 전 명도로 되돌림
  const resetBrightness = () => {
    const cur = hexToHsl(hex);
    const base = hexToHsl(brightnessBase);
    const sameTone =
      Math.abs(cur.h - base.h) < 2 && Math.abs(cur.s - base.s) < 2;
    if (sameTone) {
      // 색조·채도가 그대로면 원래 색을 정확히 복원 (반올림 오차 방지)
      setHsv({ ...hexToHsv(brightnessBase), h: hsv.h });
      onChange(brightnessBase, alpha);
    } else {
      applyLightness(base.l);
    }
  };

  const brightnessDrag = usePointerDrag<HTMLDivElement>(
    (x) => applyLevel(posToLevel(x)),
    () => {
      const { h, s } = hexToHsl(hex);
      brightnessHsRef.current = { h, s };
    }
  );

  const currentLevel = lightnessToLevel(hexToHsl(hex).l);
  const brightness = levelToPos(currentLevel); // 슬라이더 위치 0~1
  const firstLevel = LEVEL_DARK - brightness * FIRST_LEVEL_SHIFT;
  const swatches = Array.from({ length: SWATCH_COUNT }, (_, i) => {
    const level = firstLevel - i * 100;
    return { level: Math.round(level), hex: shadeOf(hex, level) };
  });
  // 현재 색상에 가장 가까운 스와치에 점 표시
  const selectedIdx = Math.min(
    SWATCH_COUNT - 1,
    Math.max(0, Math.round((firstLevel - currentLevel) / 100))
  );
  const brightnessTrack = `linear-gradient(to right, ${TRACK_LEVELS.map(
    (lv) => `#${shadeOf(hex, lv)}`
  ).join(", ")})`;

  // ----- 6. Gradient (메인 포인트 → 서브 포인트) -----
  const [gradientType, setGradientType] = useState<GradientType>("linear");
  const gradient =
    gradientType === "linear"
      ? `linear-gradient(90deg, ${gradientFrom} 0%, ${gradientTo} 100%)`
      : `radial-gradient(circle, ${gradientFrom} 0%, ${gradientTo} 100%)`;

  return (
    <div className="current-color-field">
        <section className="cp-color-control cp-section">
            {/* 1. 2D 색상(채도/명도) 캔버스 */}
            <div
              className="cp-saturation-box"
              style={{ backgroundColor: `#${pureHue}` }}
              role="slider"
              tabIndex={0}
              aria-label="채도 / 명도"
              aria-valuetext={`채도 ${Math.round(hsv.s * 100)}%, 명도 ${Math.round(hsv.v * 100)}%`}
              onKeyDown={(e) => {
                const dx = e.key === "ArrowLeft" || e.key === "ArrowRight" ? arrowDelta(e, 0.01) : 0;
                const dy = e.key === "ArrowUp" || e.key === "ArrowDown" ? arrowDelta(e, 0.01) : 0;
                if (!dx && !dy) return;
                e.preventDefault();
                updateHsv({ h: hsv.h, s: clamp(hsv.s + dx), v: clamp(hsv.v + dy) });
              }}
              {...canvasDrag}
            >
              <div
                className="cp-thumb cp-thumb--canvas"
                style={{
                  left: `${hsv.s * 100}%`,
                  top: `${(1 - hsv.v) * 100}%`,
                  backgroundColor: `#${hex}`,
                }}
              />
            </div>
            {/* 1. 2D 색상(채도/명도) 캔버스 */}

            {/* 2. Hue(색조) 슬라이더 */}
            <div
              className="cp-hue-bar"
              role="slider"
              tabIndex={0}
              aria-label="Hue"
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsv.h)}
              onKeyDown={(e) => {
                const d = arrowDelta(e, 1);
                if (!d) return;
                e.preventDefault();
                updateHsv({ ...hsv, h: clamp(hsv.h + d, 0, 360) });
              }}
              {...hueDrag}
            >
              <div
                className="cp-thumb cp-thumb--track"
                style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: `#${pureHue}` }}
              />
            </div>
            {/* 2. Hue(색조) 슬라이더 */}

            {/* 3. Alpha(투명도) 슬라이더 */}
            <div
              className="cp-alpha-bar"
              role="slider"
              tabIndex={0}
              aria-label="Alpha"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(alpha * 100)}
              onKeyDown={(e) => {
                const d = arrowDelta(e, 0.01);
                if (!d) return;
                e.preventDefault();
                onChange(hex, Math.round(clamp(alpha + d) * 100) / 100);
              }}
              {...alphaDrag}
            >
              <div
                className="cp-alpha-overlay"
                style={{
                  background: `linear-gradient(90deg, rgba(${r}, ${g}, ${b}, 0) 0%, rgba(${r}, ${g}, ${b}, 1) 100%)`,
                }}
              />
              <div
                className="cp-thumb cp-thumb--track"
                style={{
                  left: `${alpha * 100}%`,
                  backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha})`,
                }}
              />
            </div>
            {/* 3. Alpha(투명도) 슬라이더 */}

            {/* 4. 포맷 선택 + 컬러 입력 + 복사 버튼 */}
            <div className="cp-value-row">
                <div className="format-select" ref={formatRef}>
                    <div onClick={toggleFormat} className={`selected ${isFormatOpen ? "is-opened":""}`} >
                        <p className="type">{format}</p>
                        <DropdownArrow/>
                    </div>
                    {isFormatMounted && (
                      <ul
                        ref={formatListRef}
                        className={`dropdown${isFormatVisible ? " is-open" : ""}`}
                        data-state={formatState}
                      >
                          {FORMATS.map((f) => (
                            <li
                              key={f}
                              className={`type${f === format ? " is-active" : ""}`}
                              onClick={() => {
                                setFormat(f);
                                setDraft(null);
                                closeFormat();
                              }}
                            >
                              {f}
                            </li>
                          ))}
                      </ul>
                    )}
                </div>
                <div className="cp-input-box">
                    <input
                      type="text"
                      className="cp-color-input"
                      value={draft ?? formatted}
                      onFocus={() => setDraft(formatted)}
                      onChange={(e) => setDraft(e.target.value)}
                      onBlur={commitDraft}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                        if (e.key === "Escape") {
                          setDraft(null);
                          e.currentTarget.blur();
                        }
                      }}
                      spellCheck={false}
                      autoComplete="off"
                      aria-label="색상 코드 입력"
                    />
                    <div
                      className="cp-icon-btn"
                      aria-label="색상 복사"
                      onClick={(e) => copyHex(formatted, "current", e)}
                    >
                        <CopyWhite/>
                    </div>
                </div>
            </div>

        </section>


        {/* 5. Brightness 슬라이더 & 스와치 */}
        <section className="cp-section">

            <div className="brightness-wrap section-wrap">

                <div className="cp-section-header">
                    <p className="cp-section-title">Brightness</p>
                    <div className="cp-section-btn" onClick={() => {
                        brightnessHsRef.current = null;
                        resetBrightness();
                      }}>
                      <Reset/>
                      <p className="btn">Reset</p>
                    </div>
                </div>

                <div className="cp-brightness">
                    <div
                      className="cp-brightness-bar"
                      style={{ background: brightnessTrack }}
                      role="slider"
                      tabIndex={0}
                      aria-label="Brightness"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(brightness * 100)}
                      onKeyDown={(e) => {
                        const d = arrowDelta(e, 0.01);
                        if (!d) return;
                        e.preventDefault();
                        brightnessHsRef.current = null;
                        applyLevel(posToLevel(clamp(brightness + d)));
                      }}
                      {...brightnessDrag}
                    >
                        <div
                          className="cp-thumb cp-thumb--track"
                          style={{ left: `${brightness * 100}%` }}
                        />
                    </div>

                    <div className="cp-swatches">
                        {swatches.map((s, i) => (
                          <div
                            key={i}
                            className={`cp-swatch${i === selectedIdx ? " is-selected" : ""}`}
                            style={{ backgroundColor: `#${s.hex}` }}
                            aria-label={String(s.level)}
                            title={`${s.level} · #${s.hex}`}
                            onClick={() => {
                              brightnessHsRef.current = null;
                              applyLevel(s.level);
                            }}
                          >
                            {i === selectedIdx && <span className="cp-swatch-dot" />}
                          </div>
                        ))}
                    </div>
                </div>


            </div>

        </section>

        {/* 6. Gradient palette */}
        <section className="cp-section cp-gradient-wrap">
            <div className="section-wrap cp-wrap">

                <div className="cp-section-header">
                    <p className="cp-section-title">Gradient</p>
                    <Link to="/gradient" className="cp-section-btn">
                      <p className="btn">Edit Gradient</p>
                      <RightArrow/>
                    </Link>
                </div>

                <div className="cp-gradient-controls">
                  <div className="cp-mode-group">
                    <button
                      type="button"
                      className={`cp-mode-btn${gradientType === "linear" ? " is-active" : ""}`}
                      onClick={() => setGradientType("linear")}
                    >
                      Linear
                    </button>
                    <button
                      type="button"
                      className={`cp-mode-btn${gradientType === "radial" ? " is-active" : ""}`}
                      onClick={() => setGradientType("radial")}
                    >
                      Radial
                    </button>
                  </div>

                  <button
                    type="button"
                    className="cp-copy-pill"
                    onClick={(e) => copyHex(`background: ${gradient};`, "gradient", e)}
                  >
                    <CopyBlack/>
                    <span>복사</span>
                  </button>
                </div>

                <div
                  className="cp-gradient-preview"
                  style={{ background: gradient }}
                />
               </div>
        </section>
      </div>
  );
}
