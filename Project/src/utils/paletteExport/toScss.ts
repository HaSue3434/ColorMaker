import type { PaletteItem } from "../../api/palettes";
import { toColorEntries } from "./colorRoles";

/** SCSS 변수 */
export function toScss(item: PaletteItem): string {
  const lines = toColorEntries(item).map(([name, hex]) => `$${name}: ${hex};`);
  return `// ${item.paletteName}\n${lines.join("\n")}`;
}
