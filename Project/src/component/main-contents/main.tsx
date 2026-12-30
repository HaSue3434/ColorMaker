import { useMemo } from "react";
import LikeButton from "../common/LikeButton";
import PaletteCard from "../common/paletteCard";
import { useCuratedPalettes } from "../../hooks/useCuratedPalette";
import { useAuth } from "../../hooks/useAuth";
import { notifyLibraryChanged, reloadLikes } from "../../hooks/useLikes";
import { deleteCuratedPalette } from "../../api/palettes";
import toast from "react-hot-toast";
import type { PaletteItem } from "../../api/palettes";
import { sortByLikes } from "../../utils/Likes";
import RandomColorTitle from "../common/RandomColorTitle";

import "../../common.css";
import "../../styles/main/styles.css";
import "../../styles/common/palette_lab.css";
import "../../styles/common/paletteLoading.css";
import "../../styles/main/paletteViewCard.css";
import PaletteMosaic from "./PaletteMosaic";


// svg 
import More from "../../assets/Icons/custom.svg?react"
import Heart from "../../assets/Icons/non_clicked_ht.svg?react"
import Art from "../../assets/vector/art.svg?react"


interface Props {
  /** 직접 넘기면 DB 대신 이 목록을 사용 (테스트용) */
  palettes?: PaletteItem[];
}

export default function Main({ palettes: palettesProp }: Props) {
    // 팔레트 모음: Supabase palettes 테이블 (kind = 'curated')
    const { palettes: dbPalettes, status, error, removePalette } = useCuratedPalettes();
    const { isAdmin } = useAuth();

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
    const statusMessage =
      !palettesProp && status === "loading"
        ? "팔레트를 불러오는 중입니다…"
        : !palettesProp && status === "error"
        ? `팔레트를 불러오지 못했습니다. (${error})`
        : palettes.length === 0
        ? "아직 등록된 팔레트가 없습니다."
        : null;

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
                            <div className="btn shuffle"><p>Shuffle</p></div>
                        </div>
                    </div>
                    <div className="right flex">
                        <div className="palette-view">
                            <div className="view-side-penel">
                                <div className="ui ui-profile">
                                    <div className="vector-profile sub-point"
                                    style={{background:"#AA1EFF"}}></div>
                                    <div className="vector-rect">
                                        <div className="rect rect1"></div>
                                        <div className="rect rect2"></div>
                                    </div>
                                </div>

                                <div className="ui ui-side-tab">
                                    <div className="rect-tab"><div className="in-rect"></div></div>
                                    <div className="rect"></div>
                                </div>

                            </div>

                            <div className="palettes-container">
                                
                                <div className="dimmed"></div>
                                <div className="palettes">
                                    <PaletteMosaic featured={["#F4F4F4", "#181818", "#E46344", "#AC1DFF", "#E4E4E4"]} />
                                </div>
                            </div>
                        </div>
                        
                        {/* palette card */}
                        <div className="view-palette-card">
                            <div className="view-wrap m-background"
                            style={{background:"#fafafa"}}>
                                <div className="art">
                                    <Art/>
                                </div>
                                <div className="floor sub-background"
                                style={{background:"#272727"}}>
                                    <div className="palette-infor">
                                        <p className="palette-name">Palette name</p>
                                        <div className="palette-tag">
                                            <span>Palette tag</span>
                                            <span>Palette tag</span>
                                            <span>Palette tag</span>
                                        </div>
                                    </div>
                                    <div className="btn-group">
                                        <div className="like-btn btn">
                                            <Heart/>
                                            <span className="like-cnt">1</span>
                                        </div>
                                        <div className="more-btn btn">
                                            <More/>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
                {/* other palettes */}
                <section className="palette-lab section-margin">
                    <div className="curated">
                          <h3 className="main-txt">Palette Collection</h3>
                          <p className="sub-txt">The right palette sets the mood and keeps your design readable.</p>
                          <p className="sub-txt">Click any palette to see it come to life in real time.</p>
                    </div>

                    {statusMessage && <p className="palette-status">{statusMessage}</p>}

                    <div className="palette-explore">
                      {palettes.map((item) => (
                        <PaletteCard
                          key={item.id}
                          item={item}
                          likeId={item.id}
                          onDelete={isAdmin ? () => handleAdminDelete(item) : undefined}
                          badge={
                            <LikeButton
                              id={item.id}
                              likes={item.likes}
                              className="custom btn foot-box"
                            />
                          }
                        />
                      ))}
                    </div>
                </section>
                {/* other palettes */}
            </div>
        </div>
      </>
    );
}   