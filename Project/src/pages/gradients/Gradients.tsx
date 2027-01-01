import { useMemo, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { readGradientColors } from "../../utils/editPaletteNavigation";
import { randomGradient } from "../../utils/randomGradient";

import toast from "react-hot-toast";
import "../../common.css";
import "../../styles/gradients/gradients.css";

import Angle from "./Angle";
import ColorStop, { type GradientStop } from "./ColorStop";
import CodeBox from "./CodeBox";
import Recommend from "./RecommendGradient";
import ReadyToGradient from "./ReadyToGradient";

import Shuffle from "../../assets/icons/shuffle.svg?react"

type GradientType = "linear" | "radial" | "conic";
type RadialShape = "circle" | "ellipse";

interface GradientOptions {
  type: GradientType;
  angle: number;      
  shape: RadialShape; 
  centerX: number;    
  centerY: number;    
}

const STEP_COUNT = 8;

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const rgbToHex = (rgb: number[]) =>
  "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

const sortStops = (stops: GradientStop[]) => [...stops].sort((a, b) => a.position - b.position);

/** 0~100 위치의 색을 그라디언트에서 계산 */
function colorAt(stops: GradientStop[], position: number) {
  const sorted = sortStops(stops);
  if (position <= sorted[0].position) return sorted[0].color;
  const last = sorted[sorted.length - 1];
  if (position >= last.position) return last.color;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (position >= a.position && position <= b.position) {
      const t = (position - a.position) / (b.position - a.position || 1);
      const ca = hexToRgb(a.color);
      const cb = hexToRgb(b.color);
      return rgbToHex(ca.map((v, k) => v + (cb[k] - v) * t));
    }
  }
  return last.color;
}

/** 종류별 CSS 그라디언트 문자열 */
function buildGradient(stops: GradientStop[], o: GradientOptions) {
  const list = sortStops(stops)
    .map((s) => `${s.color} ${s.position}%`)
    .join(", ");
  const at = `at ${o.centerX}% ${o.centerY}%`;

  switch (o.type) {
    case "radial":
      return `radial-gradient(${o.shape} ${at}, ${list})`;
    case "conic":
      return `conic-gradient(from ${o.angle}deg ${at}, ${list})`;
    case "linear":
    default:
      return `linear-gradient(${o.angle}deg, ${list})`;
  }
}

export default function GradientMaker() {

    const { state: routeState } = useLocation();
    const TAB_TYPES = ["Linear", "Radial", "Conic"] as const;
    
    const [stops, setStops] = useState<GradientStop[]>(() => {
      const [from, to] = readGradientColors(routeState) ?? ["#E46344", "#AC1DFF"];
      return [
        { id: 1, color: from, position: 0 },
        { id: 2, color: to, position: 100 },
      ];
    });
    const isLight = (hex: string) => {
        const n = parseInt(hex.replace("#", ""), 16);
        const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        return (r * 299 + g * 587 + b * 114) / 1000 > 160;
    };
    
    const [options, setOptions] = useState<GradientOptions>({
        type: "linear",
        angle: 90,
        shape: "circle",
        centerX: 50,
        centerY: 50,
    });
    const updateOption = <K extends keyof GradientOptions>(key: K, value: GradientOptions[K]) =>
      setOptions((prev) => ({ ...prev, [key]: value }));

    // 탭 선택 (인터렉션만)
    const [activeTab, setActiveTab] = useState(0);

    const gradient = useMemo(() => buildGradient(stops, options), [stops, options]);

    // 처음 색 ~ 끝 색을 8단계로 나눔
    const steps = useMemo(
      () =>
        Array.from({ length: STEP_COUNT }, (_, i) =>
          colorAt(stops, (i / (STEP_COUNT - 1)) * 100)
        ),
      [stops]
    );

    const copyHex = async (hex: string) => {
      try {
        await navigator.clipboard.writeText(hex);
        toast.success(`${hex} 복사되었습니다`);
      } catch {
        toast.error("복사하지 못했습니다.");
      }
    };
    

    return (
      <>
        <div className="main-container">
            <div className="wrap">
                <div className="gradient-maker">

                    {/* left */}
                    <div className="view-gradient">
                        <div className="gradient" style={{ background: gradient }}>
                            <div className="random" aria-label="random"
                                onClick={() => {
                                  setStops(randomGradient());
                                  updateOption("angle", [0, 45, 90, 135, 180, 225, 270, 315][Math.floor(Math.random() * 8)]);
                                }}>
                                <Shuffle/>
                            </div>
                        </div>
                        <div className="gradient-step">
                            {steps.map((color, i) => (
                                <div key={i} className="step" style={{ background: color }}  onClick={() => copyHex(color)}>
                                    <p className="step-hex" style={{ color: isLight(color) ? "#272727" : "#fff" }}>
                                      {color}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* right */}
                    <div className="gradient-controller">
                        <div
                          className="gradient-types"
                          style={{ "--tab-count": TAB_TYPES.length, "--tab-index": activeTab } as CSSProperties}
                        >
                            <div className="tab-indicator" aria-hidden="true"></div>
                            {TAB_TYPES.map((label, i) => (
                                <div
                                    key={label}
                                    className={`tab-type${activeTab === i ? " tab-active" : ""}`}
                                    onClick={() => {
                                      setActiveTab(i);
                                      updateOption("type", (["linear", "radial", "conic"] as const)[i]);
                                    }}
                                >
                                  {label}
                                </div>
                            ))}
                        </div>
                          
                        <div className="angle-wrap controller-section">
                            <Angle value={options.angle} onChange={(a) => updateOption("angle", a)} />
                        </div>
                          
                        <div className="color-wrap controller-section">
                          <ColorStop stops={stops} onChange={setStops} />
                        </div>

                        <CodeBox gradient={gradient} />

                    </div>
                </div>

                <Recommend
                    onSelect={(g) => {
                      const colors = g.colors.length === 1 ? [g.colors[0], g.colors[0]] : g.colors;
                      setStops((prev) =>
                        colors.map((c, i) => ({
                          id: prev[i]?.id ?? Date.now() + i,
                          color: c,
                          position: Math.round((i / (colors.length - 1)) * 100),
                        }))
                      );
                      setOptions((prev) => ({ ...prev, type: g.type, angle: g.angle }));
                      setActiveTab(["linear", "radial", "conic"].indexOf(g.type));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                />
                <ReadyToGradient />
            </div>
        </div>
      </>
    );
}