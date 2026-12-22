import toast from "react-hot-toast";
import type { PaletteItem } from "../../api/palettes";
import { getContrastTextColor } from "../color_constrast";

const WIDTH = 1200;
const SWATCH_HEIGHT = 600;
const FOOTER_HEIGHT = 120;
const FONT = `"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif`;

/** 팔레트를 PNG 이미지로 그리기 */
function drawPalette(item: PaletteItem): HTMLCanvasElement {
  const scale = 2; // 선명하게
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * scale;
  canvas.height = (SWATCH_HEIGHT + FOOTER_HEIGHT) * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  // 배경
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, WIDTH, SWATCH_HEIGHT + FOOTER_HEIGHT);

  // 색상 칸 + HEX
  const count = item.colors.length || 1;
  const swatchWidth = WIDTH / count;
  item.colors.forEach((hex, i) => {
    const x = Math.round(i * swatchWidth);
    const w = Math.round((i + 1) * swatchWidth) - x;
    ctx.fillStyle = hex;
    ctx.fillRect(x, 0, w, SWATCH_HEIGHT);

    ctx.fillStyle = getContrastTextColor(hex);
    ctx.font = `600 22px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(hex.toUpperCase(), x + w / 2, SWATCH_HEIGHT - 32);
  });

  // 하단: 팔레트 이름 + 태그
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#181818";
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(item.paletteName, 40, SWATCH_HEIGHT + FOOTER_HEIGHT / 2 - (item.tags.length ? 16 : 0));
  if (item.tags.length) {
    ctx.fillStyle = "#828282";
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(item.tags.join("  "), 40, SWATCH_HEIGHT + FOOTER_HEIGHT / 2 + 22);
  }

  return canvas;
}

/** 파일 이름에 쓸 수 없는 문자 제거 */
function toFileName(name: string) {
  const safe = name.replace(/[\\/:*?"<>|]/g, "").trim();
  return `colormaker_${safe || "palette"}.png`;
}

/** 팔레트 이미지(PNG) 다운로드 */
export async function downloadPaletteImage(item: PaletteItem): Promise<boolean> {
  try {
    const canvas = drawPalette(item);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("이미지를 만들지 못했습니다.");

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = toFileName(item.paletteName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // 바로 해제하면 파일 이름이 "download" 로 바뀌는 브라우저가 있어 잠시 뒤 해제
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast.success("이미지가 다운로드되었습니다");
    return true;
  } catch {
    toast.error("이미지를 다운로드하지 못했습니다.");
    return false;
  }
}