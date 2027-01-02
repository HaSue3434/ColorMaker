import type { TagOption } from "../constants/tagOption";

/** 주소(?color=Blue&category=Minimal&hex=E46344&q=sunset)에 담기는 검색 조건 */
export interface SearchQuery {
  colors: string[];     // 색상 태그 이름 (예: "Blue")
  categories: string[]; // 카테고리 이름 (예: "Minimal")
  hexes: string[];      // 색 코드 (예: "#E46344")
  texts: string[];      // 팔레트 이름 검색어 (예: "sunset")
}

/** 주소 → 검색 조건 */
export function readSearchQuery(params: URLSearchParams): SearchQuery {
  return {
    colors: params.getAll("color"),
    categories: params.getAll("category"),
    hexes: params
      .getAll("hex")
      .map((h) => h.replace("#", "").toUpperCase())
      .filter((h) => /^[0-9A-F]{6}$/.test(h))
      .map((h) => `#${h}`),
    texts: params.getAll("q").map((t) => t.trim()).filter(Boolean),
  };
}

/** 헤더에서 고른 태그 → 검색 페이지 주소 */
export function buildSearchUrl(tags: TagOption[], colorTags: TagOption[]): string {
  const params = new URLSearchParams();
  const colorIds = new Set(colorTags.map((t) => t.id));

  tags.forEach((tag) => {
    if (tag.id.startsWith("hex-")) params.append("hex", (tag.color ?? tag.label).replace("#", ""));
    else if (tag.id.startsWith("q-")) params.append("q", tag.label);
    else if (colorIds.has(tag.id)) params.append("color", tag.label);
    else params.append("category", tag.label);
  });

  const qs = params.toString();
  return qs ? `/search?${qs}` : "/search";
}

/** 검색 조건 → 헤더에 보여줄 태그 (주소로 들어왔을 때 / 뒤로 가기 했을 때) */
export function queryToTags(
  query: SearchQuery,
  colorTags: TagOption[],
  categoryTags: TagOption[]
): TagOption[] {
  const byName = (list: TagOption[], name: string) => list.find((t) => t.label === name);
  return [
    ...query.colors.map((n) => byName(colorTags, n)).filter((t): t is TagOption => Boolean(t)),
    ...query.categories.map((n) => byName(categoryTags, n)).filter((t): t is TagOption => Boolean(t)),
    ...query.hexes.map((hex) => ({ id: `hex-${hex}`, label: hex, color: hex })),
    ...query.texts.map((text) => ({ id: `q-${text.toLowerCase()}`, label: text })),
  ];
}