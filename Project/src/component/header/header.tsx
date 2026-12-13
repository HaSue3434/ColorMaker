import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import "../../common.css";
import "../../styles/header/header.css";
import Search from "../../assets/Icons/search.svg?react";
import Cancel from "../../assets/Icons/cancel.svg?react";

interface TagOption {
  id: string;
  label: string;
  color?: string;
}

const MAX_WIDTH_RATIO = 0.8;
const TAG_GAP = 6;
const SAFETY_MARGIN = 12;

const COLOR_TAGS: TagOption[] = [
  { id: "color-black", label: "블랙", color: "#181818" },
  { id: "color-white", label: "화이트", color: "#fff" },
  { id: "color-blue", label: "블루", color: "#1271FF" },
  { id: "color-royalblue", label: "로열블루", color: "#4169E1" },
  { id: "color-skyblue", label: "스카이블루", color: "#87CEEB" },
  { id: "color-pink", label: "핑크", color: "#F45DEA" },
  { id: "color-plum", label: "플럼", color: "#DDA0DD" },
  { id: "color-purple", label: "퍼플", color: "#9B2AFF" },
  { id: "color-lavender", label: "라벤더", color: "#E6E6FA" },
  { id: "color-olive", label: "올리브", color: "#979700" },
  { id: "color-crimson", label: "크림슨", color: "#DC143C" },
  { id: "color-navy", label: "네이비", color: "#000080" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
  { id: "color-mint", label: "민트", color: "#01DDB8" },
];

const CATEGORY_TAGS: TagOption[] = [
  { id: "cat-calm", label: "차분한" },
  { id: "cat-uiux", label: "UI/UX" },
  { id: "cat-minimal", label: "미니멀" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
  { id: "cat-brand", label: "브랜드" },
];

function parseCompletedHexColor(raw: string): string | null {
  const trimmed = raw.trim();
  const match = /^#?([0-9A-Fa-f]{6})$/.exec(trimmed);
  if (!match) return null;

  return `#${match[1].toUpperCase()}`;
}

export default function Header() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [selectedTags, setSelectedTags] = useState<TagOption[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [hasHorizontalScrollbar, setHasHorizontalScrollbar] = useState(false);

  const containHeaderRef = useRef<HTMLDivElement>(null);
  const searchFormRef = useRef<HTMLFormElement>(null);
  const addTagRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const exceptionMeasureRef = useRef<HTMLDivElement>(null);
  const selectedTagsRef = useRef<TagOption[]>(selectedTags);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    selectedTagsRef.current = selectedTags;
  }, [selectedTags]);

  const computeVisibleCount = useCallback((tags: TagOption[]): number => {
    if (tags.length === 0) {
      return 0;
    }

    const formEl = searchFormRef.current;
    const measureEl = measureRef.current;
    if (!formEl || !measureEl) {
      return tags.length;
    }

    const maxAllowedWidth = Math.max(
      0,
      formEl.clientWidth * MAX_WIDTH_RATIO - SAFETY_MARGIN
    );
    const exceptionWidth =
      (exceptionMeasureRef.current?.getBoundingClientRect().width ?? 68) +
      TAG_GAP;

    const tagEls = Array.from(
      measureEl.querySelectorAll<HTMLElement>("[data-measure-tag='true']")
    );

    if (tagEls.length === 0) {
      return tags.length;
    }

    const widths = tagEls.map((el) => el.getBoundingClientRect().width);
    const totalAllWidth = widths.reduce(
      (acc, w, idx) => acc + w + (idx > 0 ? TAG_GAP : 0),
      0
    );

    if (totalAllWidth <= maxAllowedWidth) {
      return widths.length;
    }

    let usedWidth = 0;
    let count = 0;

    for (let i = 0; i < widths.length; i++) {
      const w = widths[i];
      const gap = count > 0 ? TAG_GAP : 0;
      const hasRemainingAfterThis = i < widths.length - 1;

      const neededWithException = hasRemainingAfterThis
        ? usedWidth + gap + w + exceptionWidth
        : usedWidth + gap + w;

      if (neededWithException <= maxAllowedWidth) {
        usedWidth += gap + w;
        count++;
      } else {
        break;
      }
    }

    return count;
  }, []);

  const syncScrollbarPadding = useCallback(() => {
    const addTagEl = addTagRef.current;
    if (!addTagEl) {
      setHasHorizontalScrollbar(false);
      return;
    }
    const isOverflowing = addTagEl.scrollWidth > addTagEl.clientWidth + 1;
    setHasHorizontalScrollbar(isOverflowing);
  }, []);

  const scheduleRecalculate = useCallback(
    (nextTags?: TagOption[]) => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      const targetTags = nextTags ?? selectedTagsRef.current;
      setVisibleCount(computeVisibleCount(targetTags));

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        setVisibleCount(computeVisibleCount(selectedTagsRef.current));
        syncScrollbarPadding();
      });
    },
    [computeVisibleCount, syncScrollbarPadding]
  );

  useEffect(() => {
    const formEl = searchFormRef.current;
    if (!formEl || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      scheduleRecalculate();
    });
    observer.observe(formEl);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [scheduleRecalculate]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containHeaderRef.current &&
        !containHeaderRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const updateSelectedTags = useCallback(
    (updater: (prev: TagOption[]) => TagOption[]) => {
      setSelectedTags((prev) => {
        const next = updater(prev);
        selectedTagsRef.current = next;
        scheduleRecalculate(next);
        return next;
      });
    },
    [scheduleRecalculate]
  );

  const addHexTagIfNeeded = (hex: string) => {
    const hexTagId = `hex-${hex}`;
    updateSelectedTags((prev) => {
      if (prev.some((item) => item.id === hexTagId)) {
        return prev;
      }
      return [
        ...prev,
        {
          id: hexTagId,
          label: hex,
          color: hex,
        },
      ];
    });
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    const completedHex = parseCompletedHexColor(nextValue);

    if (completedHex) {
      addHexTagIfNeeded(completedHex);
      setSearchValue("");
      return;
    }

    setSearchValue(nextValue);
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  };

  const handleToggleTag = (tag: TagOption) => {
    updateSelectedTags((prev) => {
      const exists = prev.some((item) => item.id === tag.id);
      if (exists) {
        return prev.filter((item) => item.id !== tag.id);
      }
      return [...prev, tag];
    });
  };

  const handleRemoveTag = (id: string) => {
    updateSelectedTags((prev) => prev.filter((tag) => tag.id !== id));
  };

  const visibleTags = selectedTags.slice(0, visibleCount);
  const hiddenCount = Math.max(0, selectedTags.length - visibleCount);
  const showException = hiddenCount > 0;

  return (
    <>
      <div className="fixed-header">
        <div className="contain-header" ref={containHeaderRef}>
          <div className="visible-head">
            <form
              ref={searchFormRef}
              className="search-form"
              style={{
                display: "flex",
                alignItems: "center",
                minWidth: 0,
              }}
              onSubmit={(e) => e.preventDefault()}
            >
              <label htmlFor="header-search-input" className="sr-only">
                <Search />
              </label>

              {/* add tag */}
              <div
                ref={addTagRef}
                className="add-tag"
                style={{
                  display: selectedTags.length > 0 ? "flex" : "none",
                  alignItems: "center",
                  flexShrink: 0,
                  maxWidth: `${MAX_WIDTH_RATIO * 100}%`,
                  minWidth: 0,
                  paddingBottom: hasHorizontalScrollbar ? "8px" : "0px",
                }}
              >
                {visibleTags.map((tag) => (
                  <div
                    key={tag.id}
                    className="selected-tag"
                    style={{ flexShrink: 0 }}
                  >
                    <div className="tag-box">
                      {tag.color && (
                        <div
                          className="selected-color"
                          style={{ background: tag.color }}
                        ></div>
                      )}
                      <div className="tag-name">
                        <span>{tag.label}</span>
                      </div>
                    </div>
                    <div
                      className="cancel"
                      onClick={() => handleRemoveTag(tag.id)}
                    >
                      <Cancel />
                    </div>
                  </div>
                ))}

                {/* 80% 한도에 다다르거나 다음 태그 자리가 부족할 때 표시 */}
                <div
                  className="exception"
                  style={{
                    display: showException ? "inline-flex" : "none",
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                  }}
                >
                  {`외 ${hiddenCount}개...`}
                </div>
              </div>
              {/* add tag */}

              {/* 너비 측정을 위한 숨김 레이어 */}
              <div
                ref={measureRef}
                aria-hidden="true"
                style={{
                  position: "fixed",
                  visibility: "hidden",
                  pointerEvents: "none",
                  top: "-9999px",
                  left: "-9999px",
                  display: "flex",
                  gap: `${TAG_GAP}px`,
                  whiteSpace: "nowrap",
                }}
              >
                {selectedTags.map((tag) => (
                  <div
                    key={tag.id}
                    className="selected-tag"
                    data-measure-tag="true"
                  >
                    <div className="tag-box">
                      {tag.color && (
                        <div
                          className="selected-color"
                          style={{ background: tag.color }}
                        ></div>
                      )}
                      <div className="tag-name">
                        <span>{tag.label}</span>
                      </div>
                    </div>
                    <div className="cancel">
                      <Cancel />
                    </div>
                  </div>
                ))}
              </div>

              <input
                id="header-search-input"
                type="search"
                className="search-input"
                style={{ flex: 1, minWidth: 150 }}
                placeholder="색상 이름 또는 태그로 검색 (예: 383838)"
                value={searchValue}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                onFocus={() => setIsDropdownOpen(true)}
              />
            </form>
          </div>

          <div
            className="dropdown-container"
            style={{ display: isDropdownOpen ? "block" : "none" }}
          >
            <div className="color-type types">
              <p className="dr-section">Color Type</p>
              <div className="tag-color tag-wrap">
                {COLOR_TAGS.map((tag) => {
                  const isSelected = selectedTags.some(
                    (item) => item.id === tag.id
                  );
                  return (
                    <div
                      key={tag.id}
                      className={`tag-box ${isSelected ? "is-selected" : ""}`}
                      onClick={() => handleToggleTag(tag)}
                    >
                      {tag.color && (
                        <div
                          className="tag-color"
                          style={{ background: tag.color }}
                        ></div>
                      )}
                      <div className="tag-name">
                        <span>{tag.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="category types">
              <p className="dr-section">Category</p>
              <div className="tag-category tag-wrap">
                {CATEGORY_TAGS.map((tag) => {
                  const isSelected = selectedTags.some(
                    (item) => item.id === tag.id
                  );
                  return (
                    <div
                      key={tag.id}
                      className={`tag-box ${isSelected ? "is-selected" : ""}`}
                      onClick={() => handleToggleTag(tag)}
                    >
                      <div className="tag-name">
                        <span>{tag.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}