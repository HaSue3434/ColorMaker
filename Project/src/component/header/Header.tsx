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
import Search from "../../assets/icons/search.svg?react";
import Cancel from "../../assets/icons/cancel.svg?react";
import { type TagOption } from "../../constants/tagOption";
import { useTags } from "../../hooks/useTags";
import { useAnimatedPresence } from "../../hooks/useAnimatedPresence";
import { useLocation, useNavigate } from "react-router-dom";
import { buildSearchUrl, queryToTags, readSearchQuery } from "../../utils/searchQuery";
import { cssColorToHex } from "../../utils/cssColor";

const MAX_WIDTH_RATIO = 0.8;
const TAG_GAP = 6;
const SAFETY_MARGIN = 12;
const INPUT_MIN = 120;

function parseCompletedHexColor(raw: string): string | null {
  const trimmed = raw.trim();
  const match = /^#?([0-9A-Fa-f]{6})$/.exec(trimmed);
  if (!match) return null;

  return `#${match[1].toUpperCase()}`;
}

export default function Header() {

    
  const { category: categoryTags, color: colorTags } = useTags();
  const {
    ref: searchDropdownRef,
    isMounted: isSearchDropdownMounted,
    isVisible: isSearchDropdownVisible,
    dataState: searchDropdownState,
    open: openSearchDropdown,
    close: closeSearchDropdown,
  } = useAnimatedPresence<HTMLDivElement>();
  const [searchValue, setSearchValue] = useState("");
  const [selectedTags, setSelectedTags] = useState<TagOption[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [hasHorizontalScrollbar, setHasHorizontalScrollbar] = useState(false);
  

  const containHeaderRef = useRef<HTMLDivElement>(null);
  
  const containInnerRef = useRef<HTMLDivElement>(null);
  const [containHeight, setContainHeight] = useState<number | null>(null);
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

    const iconWidth = formEl.querySelector(".sr-only")?.getBoundingClientRect().width ?? 20;
    const maxAllowedWidth = Math.max(
      0,
      Math.min(
        formEl.clientWidth * MAX_WIDTH_RATIO,
        formEl.clientWidth - INPUT_MIN - iconWidth - 24 // 24: form 안 간격
      ) - SAFETY_MARGIN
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
        closeSearchDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [closeSearchDropdown]);

    const updateSelectedTags = useCallback(
      (updater: (prev: TagOption[]) => TagOption[]) => {
        setSelectedTags((prev) => {
          const next = updater(prev);
          selectedTagsRef.current = next;
          return next;
        });
      },
      []
    );
    useEffect(() => {
      const el = addTagRef.current;
      if (!el) return;
      const frame = requestAnimationFrame(() => {
        syncScrollbarPadding();
        el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      });
      return () => cancelAnimationFrame(frame);
    }, [selectedTags, syncScrollbarPadding]);
  
    const navigate = useNavigate();
    const location = useLocation();
    const isSearchPage = location.pathname === "/search";

    // 태그를 바꾸면 헤더에 반영 + 바로 검색 페이지로
    const searchWith = (next: TagOption[]) => {
      updateSelectedTags(() => next);
      navigate(buildSearchUrl(next, colorTags));
    };

    
    useEffect(() => {
        const current = location.pathname + location.search;
        
        if (isSearchPage && buildSearchUrl(selectedTagsRef.current, colorTags) === current) return;

        const next = isSearchPage
            ? queryToTags(readSearchQuery(new URLSearchParams(location.search)), colorTags, categoryTags)
            : []; // 검색 페이지가 아니면 태그 비움
        const frame = requestAnimationFrame(() => updateSelectedTags(() => next));
            return () => cancelAnimationFrame(frame);
        }, [isSearchPage, location.pathname, location.search, colorTags, categoryTags, updateSelectedTags]);
        
    useEffect(() => {

        const frame = requestAnimationFrame(() => {
          closeSearchDropdown();
          (document.activeElement as HTMLElement | null)?.blur(); // 입력창 포커스도 해제
        });
        return () => cancelAnimationFrame(frame);
    }, [location.pathname, closeSearchDropdown]);
        



    const addHexTagIfNeeded = (hex: string) => {
        const prev = selectedTagsRef.current;
        const hexTagId = `hex-${hex}`;
        if (prev.some((item) => item.id === hexTagId)) return;
        searchWith([...prev, { id: hexTagId, label: hex, color: hex }]);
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
      if (e.key !== "Enter") return;
      e.preventDefault();

      const text = searchValue.trim();
      if (!text) return;
      const lower = text.toLowerCase();
      const prev = selectedTagsRef.current;

      const colorTag = colorTags.find((t) => t.label.toLowerCase() === lower);
      const categoryTag = categoryTags.find((t) => t.label.toLowerCase() === lower);
      const cssHex = cssColorToHex(text);

      const tag: TagOption =
        colorTag ??
        categoryTag ??
        (cssHex
          ? { id: `hex-${cssHex}`, label: text.charAt(0).toUpperCase() + text.slice(1), color: cssHex }
          : { id: `q-${lower}`, label: text });

      setSearchValue("");
      if (prev.some((item) => item.id === tag.id)) return; // 이미 있는 조건이면 무시
      searchWith([...prev, tag]);
      closeSearchDropdown();
    };

    const handleToggleTag = (tag: TagOption) => {
        const prev = selectedTagsRef.current;
        const exists = prev.some((item) => item.id === tag.id);
        searchWith(exists ? prev.filter((item) => item.id !== tag.id) : [...prev, tag]);

        // 태그를 누르면 검색하고 창 닫기 (검색 페이지 포함)
        closeSearchDropdown();
        (document.activeElement as HTMLElement | null)?.blur(); // 입력창 포커스 해제 → 다시 누르면 열림
    };

    const handleRemoveTag = (id: string) => {
      searchWith(selectedTagsRef.current.filter((tag) => tag.id !== id));
    };

  useEffect(() => {
    const inner = containInnerRef.current;
    if (!inner) return;
    const observer = new ResizeObserver(() => setContainHeight(inner.offsetHeight));
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="fixed-header">
        <div
          className={`contain-header${isSearchDropdownVisible ? " open-header" : ""}`}
          data-state={isSearchDropdownMounted ? searchDropdownState : "closed"}
          ref={containHeaderRef}
          style={{ height: containHeight ?? undefined }}
        >
          <div className="contain-header-inner" ref={containInnerRef}>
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
              <div className="form">
                {/* add tag */}
              <div
                ref={addTagRef}
                className="add-tag"
                style={{
                  display: selectedTags.length > 0 ? "flex" : "none",
                  alignItems: "center",
                  flex: "0 1 auto",                                   // 줄어들 수 있게
                  maxWidth: `calc(100% - ${INPUT_MIN + 40}px)`,       // 입력창 자리 남기기
                  minWidth: 0,
                  paddingBottom: hasHorizontalScrollbar ? "8px" : "0px",
                }}
              >
                {selectedTags.map((tag) => (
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
                style={{ flex: 1 }}
                placeholder="Search by color name or Hexcode (#383838)"
                value={searchValue}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                onFocus={openSearchDropdown}
              />
              </div>
              
            </form>
          </div>

          {isSearchDropdownMounted && (
          <div
            ref={searchDropdownRef}
            className={`dropdown-container${isSearchDropdownVisible ? " is-open" : ""}`}
            data-state={searchDropdownState}
          >
            <div className="color-type types">
              <p className="dr-section">Color Type</p>
              <div className="tag-color tag-wrap">
                {colorTags.map((tag) => {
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
                {categoryTags.map((tag) => {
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
          )}
          </div>
        </div>
      </div>
    </>
  );
}