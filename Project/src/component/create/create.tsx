import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import toast from "react-hot-toast";
import "../../common.css";
import "../../styles/create/create.css";
import "../../styles/create/colorpickerPanel.css";
import TagPlus from "../../assets/Icons/tag-plus.svg?react";
import DropdownArrow from "../../assets/Icons/dropdown-tag.svg?react";
import TagCancel from "../../assets/Icons/cancel.svg?react";
import Return from "../../assets/Icons/return.svg?react";
import Icon1 from "../../assets/Icons/icon1.svg?react";
import Icon2 from "../../assets/Icons/icon2.svg?react";
import Icon3 from "../../assets/Icons/icon3.svg?react";
import Plus from "../../assets/Icons/circle_plus_white.svg?react";
import Success from "../../assets/Icons/success.svg?react";

import { useAnimatedPresence } from "../../hooks/useAnimatedPresence";
import ColorPickerRightPanel from "./colorpickerPanel"
import { normalizeHex, toCssColor } from "../../utils/color";
import { getContrastTextColor } from "../../utils/color_constrast";
import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "react-router-dom";
import { readEditColors } from "../../utils/editPaletteNavigation";
import { addCuratedPalette, createPersonalPalette } from "../../api/palettes";
import { notifyLibraryChanged } from "../../hooks/useLikes";

type ColorKey =
  | "main-background"
  | "sub-background"
  | "main-point"
  | "sub-point"
  | "border";

interface PaletteColor {
  key: ColorKey;
  label: string;
  /** 실제 적용 중인 색상 (# 없는 6자리 HEX) */
  hex: string;
  /** 입력창에 보이는 값 (입력 중일 땐 미완성일 수 있음) */
  draft: string;
  /** 투명도 0~1 */
  alpha: number;
}

const DEFAULT_COLORS: Array<Pick<PaletteColor, "key" | "label" | "hex">> = [
  { key: "main-background", label: "Main Background", hex: "F4F4F4" },
  { key: "sub-background", label: "Sub Background", hex: "181818" },
  { key: "main-point", label: "Main Point", hex: "E46344" },
  { key: "sub-point", label: "Sub Point", hex: "AC1DFF" },
  { key: "border", label: "Divider / Border", hex: "E4E4E4" },
];

// 카테고리 드롭다운 태그 목록
const CATEGORY_TAGS = [
  "UI/UX",
  "차분한",
  "Brending",
  "일러스트",
  "인테리어",
  "패션",
  "Snow",
  "Cafe",
];

// 프리뷰 배지 색상 선택용 circle 순서
const BADGE_KEYS: ColorKey[] = ["main-point", "sub-point", "sub-background"];

/** 기본 5색 (initialHexes 가 있으면 그 색으로 — "색상 편집"으로 넘어온 팔레트) */
const createDefaultColors = (initialHexes?: string[] | null): PaletteColor[] =>
  DEFAULT_COLORS.map((c, i) => {
    const hex = initialHexes?.[i] ?? c.hex;
    return { ...c, hex, draft: hex, alpha: 1 };
  });

const sanitizeHex = (v: string) =>
  v.replace(/[^0-9a-fA-F]/g, "").toUpperCase().slice(0, 6);

/** HEX 전용 입력 (한글 조합 중 글자가 지워지는 문제 방지) */
function HexInput({
  value,
  onChange,
  onBlur,
  onFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  onFocus: () => void;
}) {
  const isComposing = useRef(false);

  return (
    <input
      type="text"
      value={value}
      onCompositionStart={() => {
        isComposing.current = true;
      }}
      onCompositionEnd={(e) => {
        isComposing.current = false;
        onChange(sanitizeHex(e.currentTarget.value));
      }}
      onChange={(e) => {
        if (isComposing.current || (e.nativeEvent as InputEvent).isComposing) {
          onChange(e.target.value);
          return;
        }
        onChange(sanitizeHex(e.target.value));
      }}
      onFocus={onFocus}
      onBlur={onBlur}
      placeholder="000000"
      aria-label="Hex 코드 입력"
      autoComplete="off"
      spellCheck={false}
    />
  );
}

export default function CreatePage() {
    // 카테고리 드롭다운: 닫혀 있을 때는 요소가 없고, 열 때 생긴 뒤 다음 프레임에 .is-open → 애니메이션 가능
    const {
      ref: tagDropdownRef,
      isOpen: isDropdownOpen,
      isMounted: isTagDropdownMounted,
      isVisible: isTagDropdownVisible,
      dataState: tagDropdownState,
      toggle: handleToggleDropdown,
      close: closeTagDropdown,
    } = useAnimatedPresence<HTMLDivElement>();
    const dropdownContainerRef = useRef<HTMLDivElement>(null);

    // 열려 있을 때만: 바깥 클릭 / Esc 로 닫기 (안의 태그를 눌러도 닫히지 않음 → 여러 개 선택 가능)
    useEffect(() => {
      if (!isDropdownOpen) return;
      const handleClickOutside = (e: globalThis.MouseEvent) => {
        if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target as Node)) {
          closeTagDropdown();
        }
      };
      const handleKeyDown = (e: globalThis.KeyboardEvent) => {
        if (e.key === "Escape") closeTagDropdown();
      };
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [isDropdownOpen, closeTagDropdown]);
  
    // 팔레트 이름 / 색상 톤 입력
    const [paletteName, setPaletteName] = useState("");
    const [tone, setTone] = useState("");

    // 로그인 상태 (어드민이면 팔레트 모음에, 일반 사용자면 보관함에 저장)
    const { user, isAdmin, loading: authLoading } = useAuth();
    const [saving, setSaving] = useState(false);
    // 빠르게 두 번 눌러도 한 번만 저장되도록 (state 는 다음 렌더까지 반영이 늦을 수 있음)
    const savingRef = useRef(false);

    // 선택된 카테고리 (클릭한 순서대로 added-tg에 표시)
    const [selectedTags, setSelectedTags] = useState<string[]>([]);

    // 드롭다운 태그 클릭: not-selected → 추가, selected → 제거
    const toggleTag = (tag: string) => {
      setSelectedTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    };

    // added-tg의 cancel 클릭: 제거 (드롭다운 태그도 not-selected로 돌아감)
    const removeTag = (tag: string) => {
      setSelectedTags((prev) => prev.filter((t) => t !== tag));
    };

    // 팔레트 카드의 "색상 편집"으로 들어오면 그 팔레트 색상이 기본값 (초기화해도 이 색으로)
    const location = useLocation();
    const [initialHexes] = useState(() => readEditColors(location.state));
    const [colors, setColors] = useState<PaletteColor[]>(() => createDefaultColors(initialHexes));
    // 현재 선택된(클릭된) 색상 → 오른쪽 컬러피커 패널과 연동
    const [activeIndex, setActiveIndex] = useState(0);
    // 프리뷰 배지(background-hex)의 배경색으로 쓸 색상
    const [badgeKey, setBadgeKey] = useState<ColorKey>("sub-background");
    const active = colors[activeIndex];

    // 한 색상만 변경 (다른 색상은 그대로)
    const updateColor = (index: number, patch: Partial<PaletteColor>) => {
      setColors((prev) =>
        prev.map((c, i) => (i === index ? { ...c, ...patch } : c))
      );
    };

    // 왼쪽 HEX 입력: 유효한 HEX가 완성됐을 때만 실제 색상 반영
    const handleHexChange = (index: number, draft: string) => {
      const hex = normalizeHex(draft);
      updateColor(index, hex ? { draft, hex } : { draft });
    };

    // 오른쪽 패널에서 색상 변경 → 선택된 색상만 변경
    const handlePanelChange = (hex: string, alpha: number) => {
      updateColor(activeIndex, { hex, draft: hex, alpha });
    };

    const handleReset = () => {
      setColors(createDefaultColors(initialHexes));
      setActiveIndex(0);
      setBadgeKey("sub-background");
    };

    // "색상 추가" 버튼: 저장
    const handleSave = async () => {
      if (savingRef.current || authLoading) return;

      const name = paletteName.trim();
      if (!name) {
        toast.error("팔레트 이름을 입력해 주세요.");
        return;
      }
      if (name.length > 50) {
        toast.error("팔레트 이름은 50자까지 입력할 수 있습니다.");
        return;
      }
      if (selectedTags.length === 0) {
        toast.error("카테고리를 1개 이상 선택해 주세요.");
        return;
      }
      if (!user) {
        toast.error("로그인이 필요합니다.");
        return;
      }

      const input = {
        name,
        colors: colors.map((c) => ({ hex: c.hex, alpha: c.alpha })),
        tags: selectedTags,
        tone,
      };

      savingRef.current = true;
      setSaving(true);
      try {
        if (isAdmin) {
          // 어드민: 팔레트 모음(메인) + 어드민 보관함
          await addCuratedPalette(input);
        } else {
          // 일반 사용자: 보관함에만 (메인에는 안 나옴)
          await createPersonalPalette(input);
        }
        notifyLibraryChanged(); // 사이드바 보관함 개수 / 보관소 페이지 갱신
        toast(isAdmin ? "팔레트 모음과 보관함에 추가되었습니다" : "보관함에 추가되었습니다", {
          icon: (
            <span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
              <Success />
            </span>
          ),
          className: "custom-copy-toast",
        });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "저장하지 못했습니다.");
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    };

    const handleSaveKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleSave();
      }
    };

    // 프리뷰에서 쓰는 역할별 색상
    const byKey = (key: ColorKey) => colors.find((c) => c.key === key)!;
    const css = (key: ColorKey) => {
      const c = byKey(key);
      return toCssColor(c.hex, c.alpha);
    };
    const hexText = (key: ColorKey) => `#${byKey(key).hex}`;
    const textOn = (key: ColorKey) => getContrastTextColor(byKey(key).hex);

    const mainBg = css("main-background");
    const subBg = css("sub-background");
    const mainPoint = css("main-point");
    const subPoint = css("sub-point");
    const divider = css("border");

  return (
    <>
      <section className="edit-container">
        <div className="edit-wrap">
          <div className="left">
            <div className="add-identity">
              {/* 입력창에서 Enter를 눌러도 페이지가 새로고침되지 않도록 */}
              <form method="Post" className="form" onSubmit={(e) => e.preventDefault()}>
                <div className="add">
                  <div className="input text-input comm-put">
                    <input
                      type="text"
                      className="input"
                      placeholder="팔레트 이름(필수)"
                      value={paletteName}
                      onChange={(e) => setPaletteName(e.target.value)}
                      maxLength={50}
                    />
                  </div>
                  <div
                    className="input select comm-put"
                    ref={dropdownContainerRef}
                  >
                    <div
                      className="input selection-tag"
                      onClick={handleToggleDropdown}
                      style={{
                        border: isDropdownOpen ? "1px solid #E46344" : undefined,
                      }}
                    >
                      <span>카테고리 선택 (필수)</span>
                      <DropdownArrow />
                    </div>
                    {isTagDropdownMounted && (
                        <div
                          ref={tagDropdownRef}
                          className={`tag-dropdown${isTagDropdownVisible ? " is-open" : ""}`}
                          data-state={tagDropdownState}
                        >
                          <ul className="tag-list">
                            {CATEGORY_TAGS.map((tag) => {
                              const isSelected = selectedTags.includes(tag);
                              return (
                                <li
                                  key={tag}
                                  className="tag"
                                  data-select={isSelected ? "selected" : "not-selected"}
                                  role="option"
                                  aria-selected={isSelected}
                                  tabIndex={0}
                                  onClick={() => toggleTag(tag)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      toggleTag(tag);
                                    }
                                  }}
                                >
                                  <p>{tag}</p>
                                  {/* 선택 시 + 아이콘이 45° 회전해 X 모양이 됨 */}
                                  <TagPlus className="tag-icon" aria-hidden="true" />
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                    )}
                  </div>
                  <div className="input select comm-put">
                    <input
                      type="text"
                      className="input"
                      placeholder="색상 톤 입력"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                    />
                  </div>
                </div>
                <div className="selected-tag">
                    <div className="selected-label"><p>선택된 카테고리</p></div>
                    <div className="selected-form">
                        {selectedTags.map((tag) => (
                          <div className="added-tg" key={tag}>
                              <p>{tag}</p>
                              <div
                                className="cancel"
                                role="button"
                                tabIndex={0}
                                aria-label={`${tag} 카테고리 삭제`}
                                onClick={() => removeTag(tag)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    removeTag(tag);
                                  }
                                }}
                              >
                                <TagCancel/>
                              </div>
                          </div>
                        ))}
                    </div>
                </div>
              </form>
            </div>
            <div className="color-control">       
                <section className="color-scheme">
                    <div className="txt-wrap">
                        <div className="txt-box"><p className="txt">팔레트 색상구성 (5컬러 조합)</p></div>
                        <div className="txt-box reset" onClick={handleReset}><Return/><p className="txt">초기화</p></div>
                    </div>
                    <div className="set">
                        {colors.map((c, i) => (
                          <div
                            className={`color-box${i === activeIndex ? " is-active" : ""}`}
                            key={c.key}
                          >
                            <div
                              className={`color ${c.key}`}
                              style={{ background: toCssColor(c.hex, c.alpha) }}
                              title={c.label}
                              role="button"
                              tabIndex={0}
                              aria-pressed={i === activeIndex}
                              onClick={() => setActiveIndex(i)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setActiveIndex(i);
                                }
                              }}
                            ></div>
                            <label className="hex-input">
                              <span className="hex-prefix" aria-hidden="true">#</span>
                              <HexInput
                                value={c.draft}
                                onChange={(v) => handleHexChange(i, v)}
                                onFocus={() => setActiveIndex(i)}
                                // 미완성 값으로 포커스를 벗어나면 마지막 유효 색상으로 되돌림
                                onBlur={() => updateColor(i, { draft: c.hex })}
                              />
                            </label>
                          </div>
                        ))}
                    </div>
                </section>
                <section className="color-preview-wrap">
                    <div className='txt-row'>
                        <p className='txt'>실시간 프리뷰</p>
                    </div>
                    <div className='styles-wrap'>
                        <div className='styles left-styles' style={{background: mainBg, borderColor: divider}}>
                            <div className='compatible'>
                                <div className='background-hex' style={{background: css(badgeKey)}}>
                                    <p style={{color: textOn(badgeKey)}}>Bacground: <span>{hexText("main-background")}</span></p>
                                </div>
                                <div className='compatible-sample'>
                                    {BADGE_KEYS.map((key) => (
                                      <div
                                        key={key}
                                        className={`circle ${key}${badgeKey === key ? " is-active" : ""}`}
                                        style={{background: css(key)}}
                                        role="button"
                                        tabIndex={0}
                                        aria-pressed={badgeKey === key}
                                        aria-label={`배지 배경을 ${byKey(key).label} 색상으로`}
                                        onClick={() => setBadgeKey(key)}
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setBadgeKey(key);
                                          }
                                        }}
                                      ></div>
                                    ))}
                                </div>
                            </div>
                            <div className='main-txt'>
                                <p className='large-txt' style={{color: textOn("main-background")}}>Style Preview</p>
                                <p className='small-txt'>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                            </div>
                        </div>
                        <div className='styles right-styles'>
                            <div className='top  side-box  comm-box' style={{borderColor: divider}}>
                                <div className='button-samples'>
                                    <div className='comm-btn main-point'
                                    style={{background: mainPoint}}><p style={{color: textOn("main-point")}}>Button Color</p></div>
                                    <div className='comm-btn sub-point'
                                    style={{background: subPoint}}><p style={{color: textOn("sub-point")}}>Button Color</p></div>
                                    <div className='comm-btn divider'
                                    style={{background: divider}}><p style={{color: textOn("border")}}>Button Color</p></div>
                                </div>
                            </div>
                            <div className='middle sub-background comm-box' style={{background: subBg, borderColor: divider}}>
                                <div className='txt'>
                                    <p className='guide-hex' style={{color: textOn("sub-background")}}>Sub Background: <span className='bold' style={{color: mainPoint}}>{hexText("sub-background")}</span></p>
                                    <p className='lorem'>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                                </div>
                                <div className='sub-compatible'>
                                    <div className="compatible-btn main-point" style={{background: mainPoint, color: textOn("main-point")}}>{hexText("main-point")}</div>
                                    <div className="compatible-btn sub-point" style={{background: subPoint, color: textOn("sub-point")}}>{hexText("sub-point")}</div>
                                </div>
                            </div>
                            <div className='bottom side-box comm-box' style={{borderColor: divider}}>
                                <div className='icon-box'>
                                    <div className='i i-main-point' 
                                    style={{background: mainPoint}}><Icon3/></div>
                                    <div className='i i-sub-point' 
                                    style={{background: subPoint}}><Icon2/></div>
                                    <div className='i i-sub-background' 
                                    style={{background: subBg}}><Icon1/></div>
                                </div>
                                {/* 저장 버튼: 어드민 → 팔레트 모음 + 보관함, 일반 사용자 → 보관함 */}
                                <div
                                  className='add-library'
                                  role="button"
                                  tabIndex={0}
                                  aria-disabled={saving || authLoading}
                                  onClick={handleSave}
                                  onKeyDown={handleSaveKeyDown}
                                >
                                    <Plus/>
                                    <p className='add-btn'>
                                      {saving ? "저장 중…" : isAdmin ? "팔레트 추가" : "색상 추가"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

            </div>
          </div>
          <div className="right">
                <ColorPickerRightPanel
                  hex={active.hex}
                  alpha={active.alpha}
                  onChange={handlePanelChange}
                  gradientFrom={mainPoint}
                  gradientTo={subPoint}
                />
          </div>
        </div>
      </section>
    </>
  );
}