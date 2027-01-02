import type { PaletteItem } from "../../api/palettes";
import { toColorEntries } from "./colorRoles";

/** CSS 변수 */
export function toCss(item: PaletteItem): string {
  const lines = toColorEntries(item).map(([name, hex]) => `  --${name}: ${hex};`);
  return `/* ${item.paletteName} */\n:root {\n${lines.join("\n")}\n}`;
}
