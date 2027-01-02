/** HEX → Lab (사람 눈에 가까운 색 거리 계산용) */
function hexToLab(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const r = toLinear((n >> 16) & 255);
  const g = toLinear((n >> 8) & 255);
  const b = toLinear(n & 255);

  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** 두 색의 거리 (0 = 똑같음, 보통 20 이하면 비슷하다고 느낌) */
export function colorDistance(a: string, b: string): number {
  const [l1, a1, b1] = hexToLab(a);
  const [l2, a2, b2] = hexToLab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

/** 색의 선명함 (0 = 회색/흰색/검정) */
function chroma(hex: string): number {
  const [, a, b] = hexToLab(hex);
  return Math.hypot(a, b);
}

/** 이 거리 안이면 "비슷한 색" */
export const SIMILAR_DISTANCE = 30;

/**
 * 팔레트와 색의 가까운 정도 (작을수록 비슷)
 * - 색이 있는 기준색(빨강, 파랑…) → 팔레트의 서브 배경·포인트·서브 포인트와 비교
 * - 무채색 기준색(흰색, 검정, 회색) → 팔레트 5색 전부와 비교
 * colors: [메인 배경, 서브 배경, 메인 포인트, 서브 포인트, 구분선]
 */
export function paletteColorScore(colors: string[], target: string): number {
  const pool = chroma(target) < 15 ? colors : colors.slice(1, 4);
  return Math.min(...pool.map((c) => colorDistance(c, target)));
}