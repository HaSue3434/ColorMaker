let ctx: CanvasRenderingContext2D | null = null;

/**
 * CSS 색 이름 → HEX ("snow" → "#FFFAFA"), 색 이름이 아니면 null
 * 브라우저에 내장된 색 이름(약 140개)을 그대로 사용
 */
export function cssColorToHex(name: string): string | null {
  const value = name.trim().toLowerCase();
  if (!/^[a-z]+$/.test(value)) return null; // 영문 한 단어만

  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return null;

  // 잘못된 이름이면 브라우저가 무시하고 이전 값을 유지함 → 서로 다른 두 값으로 확인
  ctx.fillStyle = "#000000";
  ctx.fillStyle = value;
  const a = String(ctx.fillStyle);
  ctx.fillStyle = "#ffffff";
  ctx.fillStyle = value;
  const b = String(ctx.fillStyle);
  if (a !== b || !a.startsWith("#")) return null;

  return a.toUpperCase();
}