import type { PaletteItem } from "../../api/palettes";

/** 팔레트 색상 순서별 이름 */
export const COLOR_ROLES = [
  "main-background",
  "sub-background",
  "main-point",
  "sub-point",
  "border",
] as const;

/** [이름, HEX] 목록 */
export function toColorEntries(item: PaletteItem): [string, string][] {
  return item.colors.map((hex, i) => [COLOR_ROLES[i] ?? `color-${i + 1}`, hex.toUpperCase()]);
}
