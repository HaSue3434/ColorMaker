import { normalizeHex } from "./color";

/** 색상 만들기 페이지로 넘기는 값 (react-router location.state) */
export interface EditPaletteState {
  /** "#F4F4F4" 형태 5개: 메인 배경, 서브 배경, 메인 포인트, 서브 포인트, 구분선 */
  colors: string[];
}

/** location.state 에서 넘어온 색상 5개 꺼내기 (잘못된 값이면 null) */
export function readEditColors(state: unknown): string[] | null {
  const colors = (state as Partial<EditPaletteState> | null)?.colors;
  if (!Array.isArray(colors) || colors.length !== 5) return null;
  const hexes = colors.map((c) => (typeof c === "string" ? normalizeHex(c) : null));
  return hexes.every((h): h is string => h !== null) ? hexes : null;
}
