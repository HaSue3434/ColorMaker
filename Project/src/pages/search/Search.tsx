import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import LikeButton from "../../component/common/LikeButton";
import PaletteCard from "../../component/common/PaletteCard";
import PaletteLoading from "../../component/common/PaletteLoading";
import Reveal from "../../component/common/Reveal";
import { useCuratedPalettes } from "../../hooks/useCuratedPalette";
import { useTags } from "../../hooks/useTags";
import { useVirtualGrid } from "../../hooks/useVirtualGrid";
import { readSearchQuery } from "../../utils/searchQuery";
import { paletteColorScore, SIMILAR_DISTANCE } from "../../utils/colorMatch";

import "../../common.css";
import "../../styles/main/styles.css";
import "../../styles/common/palette_lab.css";
import "../../styles/search/search.css";

/** 검색 결과 열 개수 (palette_lab.css 의 repeat(3, ...) 와 같게) */
const getSearchColumns = () => 3;

export default function SearchPage() {
  const [params] = useSearchParams();
  const { palettes, status } = useCuratedPalettes();
  const { color: colorTags } = useTags();

  const query = useMemo(() => readSearchQuery(params), [params]);

  // 색상 태그 이름 → 색 코드 (예: "Blue" → "#1271FF") + 직접 입력한 hex
  const targetColors = useMemo(
    () => [
      ...query.colors
        .map((name) => colorTags.find((t) => t.label === name)?.color)
        .filter((c): c is string => Boolean(c)),
      ...query.hexes,
    ],
    [query, colorTags]
  );

  const results = useMemo(() => {
    const wantedCategories = query.categories.map((c) => `#${c}`); // 팔레트 태그는 "#Minimal" 형태

    return palettes
      // 카테고리: 고른 카테고리가 전부 붙어 있는 팔레트만
      .filter((p) => wantedCategories.every((c) => p.tags.includes(c)))
      // 색상: 고른 색 중 하나라도 비슷한 색이 있는 팔레트만 + 가까운 순 정렬
      .map((p) => ({
        item: p,
        score: targetColors.length
          ? Math.min(...targetColors.map((t) => paletteColorScore(p.colors, t)))
          : 0,
      }))
      .filter((r) => r.score <= SIMILAR_DISTANCE)
      .sort((a, b) => a.score - b.score)
      .map((r) => r.item);
  }, [palettes, query, targetColors]);

  const {
    wrapRef, gridRef, cols, start, end, topSpace, bottomSpace,
  } = useVirtualGrid(results.length, getSearchColumns);

  const isLoading = status === "loading";
  const conditions = [
    ...query.colors,
    ...query.hexes,
    ...query.categories.map((c) => `#${c}`),
  ];

  return (
    <div className="main-container search-page">
      <div className="wrap">
        <section className="palette-lab">
          <div className="search-head">
            <h3 className="main-txt">Search Results</h3>
            <p className="sub-txt">
              {conditions.length > 0 ? conditions.join(" · ") : "All palettes"}
              {!isLoading && <span className="search-count"> — {results.length}</span>}
            </p>
          </div>

          {isLoading ? (
            <div className="palette-explore loading-explore">
              <PaletteLoading />
            </div>
          ) : results.length === 0 ? (
            <div className="search-empty">
              {/* 디자인 영역: 검색 결과 없음 */}
              <p className="search-empty-txt">No palettes match your search.</p>
            </div>
          ) : (
            <div className="palette-virtual" ref={wrapRef}>
              <div style={{ height: topSpace }} aria-hidden="true" />
              <div className="palette-explore" ref={gridRef}>
                {results.slice(start, end).map((item, i) => (
                  <Reveal key={item.id} delay={((start + i) % cols) * 70}>
                    <PaletteCard
                      item={item}
                      likeId={item.id}
                      badge={
                        <LikeButton id={item.id} likes={item.likes} className="custom btn foot-box" />
                      }
                    />
                  </Reveal>
                ))}
              </div>
              <div style={{ height: bottomSpace }} aria-hidden="true" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}