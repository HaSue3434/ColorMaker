import type { PaletteItem } from "../../api/palettes";
import { toColorEntries } from "./colorRoles";

/** Tailwind CSS v4 테마 변수 (bg-main-point, text-sub-point 등으로 사용) */
export function toTailwind(item: PaletteItem): string {
  const lines = toColorEntries(item).map(([name, hex]) => `  --color-${name}: ${hex};`);
  return `/* ${item.paletteName} */\n@theme {\n${lines.join("\n")}\n}`;
}
