// 색상 변환 유틸 (HEX / RGB / HSV / HSL)

export type RGB = { r: number; g: number; b: number };
export type HSV = { h: number; s: number; v: number }; // h: 0~360, s/v: 0~1
export type HSL = { h: number; s: number; l: number }; // h: 0~360, s/l: 0~100
export type ColorFormat = "hex" | "rgb" | "hsl";

export const clamp = (n: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, n));

/** "e46" / "#E46344" → "E46344" (유효하지 않으면 null) */
export function normalizeHex(input: string): string | null {
  const cleaned = input.replace("#", "").trim();
  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    return cleaned
      .split("")
      .map((ch) => ch + ch)
      .join("")
      .toUpperCase();
  }
  if (/^[0-9a-f]{6}$/i.test(cleaned)) return cleaned.toUpperCase();
  return null;
}

export function hexToRgb(hex: string): RGB {
  const full = normalizeHex(hex) ?? "000000";
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

const toHex2 = (n: number) =>
  Math.round(clamp(n, 0, 255)).toString(16).padStart(2, "0").toUpperCase();

export function rgbToHex({ r, g, b }: RGB): string {
  return `${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const c = v * s;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let rgb: [number, number, number];
  if (hh < 1) rgb = [c, x, 0];
  else if (hh < 2) rgb = [x, c, 0];
  else if (hh < 3) rgb = [0, c, x];
  else if (hh < 4) rgb = [0, x, c];
  else if (hh < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const m = v - c;
  return {
    r: (rgb[0] + m) * 255,
    g: (rgb[1] + m) * 255,
    b: (rgb[2] + m) * 255,
  };
}

export const hexToHsv = (hex: string) => rgbToHsv(hexToRgb(hex));
export const hsvToHex = (hsv: HSV) => rgbToHex(hsvToRgb(hsv));

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const { h } = rgbToHsv({ r, g, b });
  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const ss = clamp(s / 100);
  const ll = clamp(l / 100);
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let rgb: [number, number, number];
  if (hh < 1) rgb = [c, x, 0];
  else if (hh < 2) rgb = [x, c, 0];
  else if (hh < 3) rgb = [0, c, x];
  else if (hh < 4) rgb = [0, x, c];
  else if (hh < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const m = ll - c / 2;
  return {
    r: (rgb[0] + m) * 255,
    g: (rgb[1] + m) * 255,
    b: (rgb[2] + m) * 255,
  };
}

export const hexToHsl = (hex: string) => rgbToHsl(hexToRgb(hex));
export const hslToHex = (hsl: HSL) => rgbToHex(hslToRgb(hsl));

/** CSS에 바로 쓸 수 있는 색상 문자열 (투명도 포함) */
export function toCssColor(hex: string, alpha = 1): string {
  if (alpha >= 1) return `#${hex}`;
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${round(alpha, 2)})`;
}

const round = (n: number, digits = 0) => {
  const p = 10 ** digits;
  return Math.round(n * p) / p;
};

/** 우측 패널 입력창에 표시할 문자열 */
export function formatColor(hex: string, alpha: number, format: ColorFormat) {
  const a = round(alpha, 2);
  if (format === "rgb") {
    const { r, g, b } = hexToRgb(hex);
    return a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
  }
  if (format === "hsl") {
    const { h, s, l } = hexToHsl(hex);
    const body = `${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%`;
    return a < 1 ? `hsla(${body}, ${a})` : `hsl(${body})`;
  }
  return a < 1 ? `#${hex}${toHex2(a * 255)}` : `#${hex}`;
}

/** 사용자가 입력한 hex / rgb(a) / hsl(a) 문자열 해석 (실패 시 null) */
export function parseColor(
  input: string
): { hex: string; alpha: number } | null {
  const text = input.trim().toLowerCase();

  const hexMatch = text.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hexMatch) {
    let body = hexMatch[1];
    if (body.length <= 4) body = body.split("").map((c) => c + c).join("");
    const hex = body.slice(0, 6).toUpperCase();
    const alpha = body.length === 8 ? parseInt(body.slice(6, 8), 16) / 255 : 1;
    return { hex, alpha };
  }

  const fn = text.match(/^(rgba?|hsla?)\(([^)]+)\)$/);
  if (!fn) return null;
  const parts = fn[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;

  const nums = parts.map((p) => parseFloat(p));
  if (nums.some((n) => Number.isNaN(n))) return null;
  const alphaPart = parts[3];
  const alpha =
    alphaPart === undefined
      ? 1
      : clamp(alphaPart.endsWith("%") ? nums[3] / 100 : nums[3]);

  if (fn[1].startsWith("rgb")) {
    return { hex: rgbToHex({ r: nums[0], g: nums[1], b: nums[2] }), alpha };
  }
  return {
    hex: hslToHex({ h: nums[0], s: nums[1], l: nums[2] }),
    alpha,
  };
}

// ---------------------------------------------------------------------------
// Brightness 단계 (900 ~ 50)

export const SHADE_LEVELS = [900, 800, 700, 600, 500, 400, 300, 200, 100, 50];

/** 단계(level) → 명도(%) : 900 = 어두움, 50 = 밝음 */
export const levelToLightness = (level: number) =>
  95 - ((level - 50) / 850) * 83;

/** 명도(%) → 단계(level) : levelToLightness의 역함수 */
export const lightnessToLevel = (l: number) => 50 + ((95 - l) / 83) * 850;

/** 기준 색상의 색조/채도를 유지한 채 해당 단계의 색상을 생성 */
export function shadeOf(baseHex: string, level: number): string {
  const { h, s } = hexToHsl(baseHex);
  return hslToHex({ h, s, l: levelToLightness(level) });
}