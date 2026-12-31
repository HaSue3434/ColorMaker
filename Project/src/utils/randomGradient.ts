import type { GradientStop } from "../pages/gradients/ColorStop";

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const wrapHue = (h: number) => ((h % 360) + 360) % 360;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function hslToHex(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return (
    "#" +
    [f(0), f(8), f(4)]
      .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/** 따뜻한 색: 빨강~노랑 + 핑크 / 차가운 색: 초록~파랑~보라 */
const WARM = { from: 320, to: 420 };   // 320° ~ 60° (360 넘어가면 다시 0부터)
const COOL = { from: 150, to: 290 };

/** 노랑~연두는 같은 명도라도 밝아 보여서 조금 낮춤 */
const lightnessFix = (h: number) => (h >= 45 && h <= 170 ? -8 : 0);

let nextId = 10000;

/**
 * 보기 좋은 랜덤 그라데이션
 * - 인접색: 한 칸에 15~45°, 전체 폭은 최대 90°
 * - 색온도 통일: 따뜻한 색끼리 / 차가운 색끼리
 * - 명도·채도 비슷하게, 너무 어둡거나 밝은 색 X
 * - 2색 (70%) / 3색 (30%)
 */
export function randomGradient(): GradientStop[] {
  const count = Math.random() < 0.7 ? 2 : 3;
  const range = Math.random() < 0.5 ? WARM : COOL;
  const dir = Math.random() < 0.5 ? 1 : -1;

  // 한 칸 이동 거리 (전체 폭이 90° 넘지 않게)
  const steps = Array.from({ length: count - 1 }, () => rand(15, count === 2 ? 45 : 35));
  const span = steps.reduce((a, b) => a + b, 0);

  // 전체가 색온도 범위 안에 들어가도록 시작 hue 선택
  const start = rand(range.from, range.to - span);
  const hues = [start];
  steps.forEach((s) => hues.push(hues[hues.length - 1] + s));
  if (dir === -1) hues.reverse(); // 방향 랜덤

  // 채도·명도 기준값 (가운데 톤) → 색마다 조금씩만 흔들기
  const baseS = rand(62, 85);
  const baseL = rand(55, 66);

  return hues.map((h, i) => {
    const hue = wrapHue(h);
    const s = clamp(baseS + rand(-6, 6), 50, 90);
    const l = clamp(baseL + rand(-5, 5) + lightnessFix(hue), 42, 72);
    return {
      id: nextId++,
      color: hslToHex(hue, s, l),
      position: Math.round((i / (count - 1)) * 100),
    };
  });
}