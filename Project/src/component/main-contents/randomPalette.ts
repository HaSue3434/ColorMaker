import { hslToHex } from "../../utils/color";

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const wrapHue = (h: number) => ((h % 360) + 360) % 360;

type Scheme = "analogous" | "complementary" | "monochrome" | "triad" | "warmCool";
const SCHEMES: Scheme[] = ["analogous", "complementary", "monochrome", "triad", "warmCool"];

/** 어울리는 색 5개 랜덤 생성 ("#RRGGBB") */
export function randomPalette(): string[] {
  const base = rand(0, 360);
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
  const lightness = [rand(28, 42), rand(42, 55), rand(55, 68), rand(68, 80), rand(82, 93)];
  if (Math.random() < 0.5) lightness.reverse();

  return hues.map(
    (h, i) => `#${hslToHex({ h: wrapHue(h + rand(-6, 6)), s: rand(30, 66), l: lightness[i] })}`
  );
}
