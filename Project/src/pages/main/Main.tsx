import { useMemo, useRef, useLayoutEffect, useState, type CSSProperties } from "react";
import LikeButton from "../../component/common/LikeButton";
import PaletteCard from "../../component/common/PaletteCard";
import { useCuratedPalettes } from "../../hooks/useCuratedPalette";
import { useAuth } from "../../hooks/useAuth";
import { notifyLibraryChanged, reloadLikes } from "../../hooks/useLikes";
import { deleteCuratedPalette } from "../../api/palettes";
import toast from "react-hot-toast";
import type { PaletteItem } from "../../api/palettes";
import { sortByLikes } from "../../utils/likes";
import RandomColorTitle from "../../component/common/RandomColorTitle";
import { gsap } from "gsap";
import { whenPageRevealed } from "../../utils/pageLoaded";
import { harmonyPalette } from "../../utils/harmonyPalette";
import PaletteCustomDropdown from "../../component/common/PaletteCustomDropdown";
import PaletteLoading from "../../component/common/PaletteLoading";
import { debugLoading } from "../../utils/debugLoading";
import { useVirtualGrid } from "../../hooks/useVirtualGrid";
import Reveal from "../../component/common/Reveal";
import { makePaletteName } from "../../utils/randomPaletteName";
import { useCopyHex } from "../../hooks/useCopyHex";


import "../../common.css";
import "../../styles/main/styles.css";
import "../../styles/common/palette_lab.css";
import "../../styles/common/paletteLoading.css";
import "../../styles/main/paletteViewCard.css";
import PaletteMosaic from "./PaletteMosaic";

// svg
import Art from "../../assets/vector/art.svg?react";

/** 처음 보여줄 색: 메인 배경, 서브 배경, 포인트, 서브 포인트, 윤곽선 */
const DEFAULT_VIEW_COLORS = ["#fafafa", "#272727", "#E46344", "#AC1DFF", "#eaeaea"];
const getPaletteColumns = () => 3;

interface Props {
  /** 직접 넘기면 DB 대신 이 목록을 사용 (테스트용) */
  palettes?: PaletteItem[];
}

export default function Main({ palettes: palettesProp }: Props) {
    // 팔레트 모음: Supabase palettes 테이블 (kind = 'curated')
    const { palettes: dbPalettes, status, removePalette } = useCuratedPalettes();
    const { isAdmin } = useAuth();
    const { copyHex, isCopied } = useCopyHex();
    const [selectedId, setSelectedId] = useState<string | number | null | undefined>(undefined);
    const [pickedColors, setPickedColors] = useState(DEFAULT_VIEW_COLORS);
    const [shuffleName, setShuffleName] = useState("Shuffled Palette");

    const viewCardRef = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      const card = viewCardRef.current;
      if (!card) return;
      let tween: gsap.core.Tween | undefined;
      let cancelled = false;

      // 그리기 전에 아래로 내려 두고 숨김
      gsap.set(card, { autoAlpha: 0, y: 20, x: 20 });

      whenPageRevealed().then(() => {
        if (cancelled) return;
        tween = gsap.to(card, {
          autoAlpha: 1,
          y: 0,
          x: 0,
          duration: 1,
          delay: 0.3,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        });
      });

      return () => {
        cancelled = true;
        tween?.kill();
        gsap.set(card, { clearProps: "transform,opacity,visibility" });
      };
    }, []);

    // 어드민만: 팔레트 모음에서 완전히 삭제 (DB 삭제 → 모든 사용자의 보관함에서도 사라짐)
    const handleAdminDelete = async (item: PaletteItem) => {
      if (!window.confirm(`"${item.paletteName}" 팔레트를 완전히 삭제합니다.\n모든 사용자의 보관함에서도 사라집니다. 삭제할까요?`)) return;
      try {
        await deleteCuratedPalette(item.id);
        removePalette(item.id);
        await reloadLikes();
        notifyLibraryChanged();
        toast.success("팔레트가 삭제되었습니다");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "삭제하지 못했습니다.");
      }
    };
    // 좋아요 수가 많은 카드가 맨 앞 (불러올 때 기준 — 누르는 순간 카드가 자리를 옮기지 않도록)
    const palettes = useMemo(
      () => sortByLikes(palettesProp ?? dbPalettes, (p) => p.likes),
      [palettesProp, dbPalettes]
    );

    const {
        wrapRef: paletteWrapRef,
        gridRef: paletteGridRef,
        cols: paletteCols,
        start: paletteStart,
        end: paletteEnd,
        topSpace: paletteTopSpace,
        bottomSpace: paletteBottomSpace,
    } = useVirtualGrid(palettes.length, getPaletteColumns);


    const firstPalette = palettes[0];
    const activeId = selectedId === undefined ? firstPalette?.id ?? null : selectedId;
    const viewColors =
      selectedId === undefined ? firstPalette?.colors ?? DEFAULT_VIEW_COLORS : pickedColors;
    const [bg, subBg, point, subPoint, border] = viewColors;

    // <Art/> 안에서 쓸 색 (art.svg 의 fill 을 var(--view-…) 로 바꾸면 같이 바뀜)
    const viewVars = {
      "--view-bg": bg,
      "--view-sub-bg": subBg,
      "--view-point": point,
      "--view-sub-point": subPoint,
      "--view-border": border,
    } as CSSProperties;
    const activePalette = palettes.find((p) => p.id === activeId);

    const viewItem: PaletteItem = activePalette ?? {
      id: "shuffle",
      colors: viewColors,
      paletteName: shuffleName,
      tags: [],
      likes: 0,
    };
    // const isLoading = !palettesProp && status === "loading";
    const isLoading = debugLoading || (!palettesProp && status === "loading");

    return (
      <>
        <div className="main-container">
            <div className="wrap">
                {/* main */}
                <div className="palette-main">
                    <div className="left flex">
                        <div className="title-group">
                            <RandomColorTitle
                              as="h1"
                              className="hero-title"
                              lines={["Build bold new", "brand palettes", "in seconds!"]}
                            />
                        </div>
                        <div className="sub-title-group">
                            <p>Still searching for your brand colors?</p>
                            <p>Get inspired and find the right palette with ColorMaker.</p>
                        </div>
                        <div className="btn-group">
                            <div className="btn this-edit"><p>Edit this Palette</p></div>
                            <div
                                className="btn shuffle"
                                onClick={() => {
                                    const colors = harmonyPalette();
                                    setSelectedId(null);          // 팔레트 모음 선택 해제
                                    setPickedColors(colors);
                                    setShuffleName(makePaletteName(colors));   // 색에 맞는 이름
                                }}
                            >
                              <p>Shuffle</p>
                            </div>
                        </div>
                    </div>
                    <div className="right flex">
                        <div className="palette-view">
                            <div className="view-side-penel">
                                <div className="ui ui-profile">
                                    <div className="vector-profile sub-point"
                                    style={{ background: subPoint }}></div>
                                    <div className="vector-rect">
                                        <div className="rect rect1"></div>
                                        <div className="rect rect2"></div>
                                    </div>
                                </div>

                                <div className="ui ui-side-tab">
                                    <div className="rect-tab"
                                    style={{background: point}}><div className="in-rect"></div></div>
                                    <div className="rect"></div>
                                </div>

                            </div>

                            <div className="palettes-container">

                                <div className="dimmed"></div>
                                <div className="palettes">
                                    <PaletteMosaic featured={viewColors} />
                                </div>
                            </div>
                        </div>

                        {/* palette card */}
                        <div className="view-palette-card" ref={viewCardRef} style={viewVars}>
                            <div className="view-wrap m-background"
                            style={{ background: bg }}>
                                <div className="art">
                                    <Art/>
                                </div>
                                <div className="floor sub-background"
                                style={{ background: subBg }}>
                                    <div className="palette-infor">
                                        <p className="palette-name" title={viewItem.paletteName}>
                                            {viewItem.paletteName}
                                        </p>
                                    </div>
                                    <div className="btn-group">
                                        <PaletteCustomDropdown
                                            item={viewItem}
                                            likeId={activePalette?.id}
                                            triggerClassName="more-btn btn"
                                        />
                                    </div>
                                </div>
                                <div className="color-palette">
                                  {[
                                    { role: "background", hex: bg },
                                    { role: "sub-background", hex: subBg },
                                    { role: "point", hex: point },
                                    { role: "sub-point", hex: subPoint },
                                    { role: "border", hex: border },
                                  ].map(({ role, hex }) => (
                                    <button
                                      key={role}
                                      type="button"
                                      className={`${role} color${isCopied(`view-${role}`) ? " is-copied" : ""}`}
                                      style={{ background: hex }}
                                      title={hex.toUpperCase()}
                                      aria-label={`${role} ${hex.toUpperCase()} 복사`}
                                      onClick={(e) => copyHex(hex.toUpperCase(), `view-${role}`, e)}
                                    />
                                  ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {/* other palettes */}
                <section className="palette-lab section-margin">
                    <div className="curated">
                        <h3 className={`main-txt`}> Palette Collection</h3>
                        <p className="sub-txt">The right palette sets the mood and keeps your design readable.</p>
                        <p className="sub-txt">Click any palette to see it come to life in real time.</p>
                    </div>

                    
                    {isLoading ? (
                      <div className="palette-explore loading-explore">
                        <PaletteLoading />
                      </div>
                    ) : (
                      <div className="palette-virtual" ref={paletteWrapRef}>
                        {/* 위쪽 빈 공간 (안 그린 줄들) */}
                        <div style={{ height:paletteTopSpace }} aria-hidden="true" />
                    
                        <div className="palette-explore" ref={paletteGridRef}>
                          {palettes.slice(paletteStart, paletteEnd).map((item, i) => (
                            <Reveal
                              key={item.id}
                              delay={((paletteStart + i) % paletteCols) * 70}
                            >
                              <PaletteCard
                                item={item}
                                likeId={item.id}
                                selected={activeId === item.id}
                                onSelect={() => {
                                  setSelectedId(item.id);
                                  setPickedColors(item.colors);
                                }}
                                onDelete={isAdmin ? () => handleAdminDelete(item) : undefined}
                                badge={
                                  <LikeButton
                                    id={item.id}
                                    likes={item.likes}
                                    className="custom btn foot-box"
                                  />
                                }
                              />
                            </Reveal>
                          ))}
                        </div>
                      
                        {/* 아래쪽 빈 공간 */}
                        <div style={{ height: paletteBottomSpace }} aria-hidden="true" />
                      </div>
                    )}
                </section>
                {/* other palettes */}
            </div>
        </div>
      </>
    );
}