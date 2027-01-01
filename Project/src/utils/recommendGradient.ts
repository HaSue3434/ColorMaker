export interface RecommendItem {
  id: string;
  name: string;
  type: "linear" | "radial" | "conic";
  angle: number;
  colors: string[]; // 1~5개
  createdAt?: string;
}

/** 추천 그라데이션 → CSS 값 */
export function toGradientCss(g: RecommendItem) {
  if (g.colors.length === 1) return g.colors[0];
  const list = g.colors
    .map((c, i) => `${c} ${Math.round((i / (g.colors.length - 1)) * 100)}%`)
    .join(", ");
  if (g.type === "radial") return `radial-gradient(circle at 50% 50%, ${list})`;
  if (g.type === "conic") return `conic-gradient(from ${g.angle}deg at 50% 50%, ${list})`;
  return `linear-gradient(${g.angle}deg, ${list})`;
}