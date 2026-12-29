import { hslToHex } from "../../utils/color";

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const wrapHue = (h: number) => ((h % 360) + 360) % 360;

type Scheme = "analogous" | "complementary" | "monochrome" | "triad" | "warmCool";
const SCHEMES: Scheme[] = ["analogous", "complementary", "monochrome", "triad", "warmCool"];

/**
 * 기준 색상(hue) 구간과 뽑힐 비율
 * 초록 구간이 색상환에서 넓어 균등하게 뽑으면 초록이 많아지므로 비율을 낮춤
 */
const HUE_BANDS: { from: number; to: number; weight: number }[] = [
  { from: 345, to: 380, weight: 15 }, // 레드 / 코랄 (380 = 20°)
  { from: 20, to: 50, weight: 14 }, // 오렌지 / 앰버
  { from: 50, to: 62, weight: 6 }, // 옐로
  { from: 80, to: 150, weight: 6 }, // 그린
  { from: 165, to: 200, weight: 14 }, // 틸 / 민트
  { from: 200, to: 245, weight: 20 }, // 블루 / 스카이
  { from: 255, to: 295, weight: 14 }, // 퍼플
  { from: 295, to: 345, weight: 11 }, // 핑크
];

function randomBaseHue() {
  const total = HUE_BANDS.reduce((sum, b) => sum + b.weight, 0);
  let pick = Math.random() * total;
  for (const band of HUE_BANDS) {
    pick -= band.weight;
    if (pick <= 0) return wrapHue(rand(band.from, band.to));
  }
  return rand(0, 360);
}

/** 초록 구간(약 70~160°)에 걸리면 채도를 낮춰 차분한 세이지 톤으로 */
const isGreenHue = (h: number) => h >= 70 && h <= 160;

/** 어울리는 색 5개 랜덤 생성 ("#RRGGBB") */
export function randomPalette(): string[] {
    const base = randomBaseHue();
    const scheme = SCHEMES[Math.floor(Math.random() * SCHEMES.length)];

    const hues: number[] =
      scheme === "analogous"
        ? [base - 30, base - 15, base, base + 15, base + 30]
        : scheme === "complementary"
        ? [base, base + 10, base + 180, base + 190, base + 5]
        : scheme === "monochrome"
        ? [base, base, base, base, base]
        : scheme === "triad"
        ? [base, base + 120, base + 240, base + 60, base + 180]
        : [base, base + 40, base + 160, base + 200, base + 20];

    // 진한 색 → 밝은 색 순으로 명도를 퍼뜨림 (팔레트처럼 보이게)
    const lightness = [rand(58, 88), rand(52, 52), rand(52, 63), rand(63, 75), rand(12, 88)];
    if (Math.random() < 0.5) lightness.reverse();
    return hues.map((h, i) => {
      const hue = wrapHue(h + rand(-6, 6));
      const saturation = isGreenHue(hue) ? rand(18, 38) : rand(62, 82);
      const hex = hslToHex({ h: hue, s: saturation, l: lightness[i] });
      return hex.startsWith("#") ? hex : `#${hex}`;
    });
}