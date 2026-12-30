/**
 * 서로 어울리는 역할별 랜덤 팔레트
 * [메인 배경, 서브 배경, 포인트, 서브 포인트, 윤곽선]
 *
 * - 배경 / 윤곽선은 기준 색(hue)을 아주 살짝 머금은 무채색 계열 → 어떤 포인트와도 어울림
 * - 서브 배경은 항상 어둡게 (위에 올라가는 흰 글자가 잘 보이도록)
 * - 포인트 / 서브 포인트는 색상환 규칙(보색 · 삼각 · 유사 · 분할보색)으로 짝을 맞춤
 */

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const wrap = (h: number) => ((h % 360) + 360) % 360;

/** HSL(h 0~360, s/l 0~100) → "#RRGGBB" */
const hsl = (h: number, s: number, l: number) => {
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  const hex = (v: number) => Math.round(v * 255).toString(16).padStart(2, "0");
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`.toUpperCase();
};

/** 포인트 색 기준, 서브 포인트를 얼마나 돌릴지 (색상환 규칙) */
const HARMONY_OFFSETS = [
  180, // 보색
  120, -120, // 삼각
  150, -150, // 분할 보색
  40, -40, // 유사색 (너무 붙지 않게 40도)
];

/** 연두 ~ 초록은 같은 명도에서 형광처럼 보여서 조금 어둡게 */
const vividLight = (h: number, min: number, max: number) =>
  h >= 65 && h <= 165 ? rand(min - 10, max - 10) : rand(min, max);

export function harmonyPalette(): string[] {
  const pointHue = rand(0, 360);
  const subPointHue = wrap(pointHue + pick(HARMONY_OFFSETS) + rand(-8, 8));
  // 배경은 포인트 색을 아주 살짝 머금게 (따뜻한 / 차가운 무채색)
  const baseHue = Math.random() < 0.5 ? pointHue : subPointHue;

  const isDark = Math.random() < 0.25; // 가끔 어두운 테마

  const mainBg = isDark ? hsl(baseHue, rand(8, 18), rand(9, 13)) : hsl(baseHue, rand(15, 35), rand(95, 98));
  const subBg = isDark ? hsl(baseHue, rand(8, 16), rand(18, 23)) : hsl(baseHue, rand(8, 20), rand(12, 18));
  const point = hsl(pointHue, rand(70, 90), vividLight(pointHue, 52, 60));
  const subPoint = hsl(subPointHue, rand(65, 90), isDark ? vividLight(subPointHue, 58, 68) : vividLight(subPointHue, 48, 60));
  const border = isDark ? hsl(baseHue, rand(6, 14), rand(26, 32)) : hsl(baseHue, rand(10, 22), rand(85, 90));

  return [mainBg, subBg, point, subPoint, border];
}