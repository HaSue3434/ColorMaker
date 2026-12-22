// 좋아요 수 변환 유틸

export type LikeId = string | number;

/** "1.25K" / "960" / 960 → 숫자 */
export function parseLikes(value: string | number): number {
    if (typeof value === "number") return value;
    const m = value.trim().match(/^([\d.,]+)\s*([KkMm])?$/);
    if (!m) return 0;
    const n = parseFloat(m[1].replace(/,/g, ""));
    const unit = m[2]?.toUpperCase();
    return Math.round(unit === "K" ? n * 1_000 : unit === "M" ? n * 1_000_000 : n);
}

/** 숫자 → 표시용 문자열 (1만 미만은 1씩 변화가 보이도록 전체 숫자로 표시) */
export function formatLikes(n: number): string {
    if (n < 10_000) return n.toLocaleString("ko-KR");
    if (n < 1_000_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
}


export function sortByLikes<T>(items: T[], getLikes: (item: T) => string | number): T[] {
    return items
      .map((item, index) => ({ item, index, likes: parseLikes(getLikes(item)) }))
      .sort((a, b) => b.likes - a.likes || a.index - b.index)
      .map(({ item }) => item);
}