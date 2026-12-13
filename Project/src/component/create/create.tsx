import { useState } from 'react';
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

import { useDropdown } from "../../hooks/useDropdown";
import ColorPickerRightPanel from "./colorpickerPanel"

export default function CreatePage() {
    const {
      isOpen: isDropdownOpen,
      toggle: handleToggleDropdown,
      containerRef: dropdownContainerRef,
    } = useDropdown<HTMLDivElement>();
  
    const [colors, setColors] = useState([
      { key: "main-background", hex: "f4f4f4" },
      { key: "sub-background", hex: "181818" },
      { key: "main-point", hex: "E46344" },
      { key: "sub-point", hex: "AC1DFF" },
      { key: "border", hex: "E4E4E4" },
    ]);

    // Hex 문자(0-9, A-F)만 남기고 대문자로 변환
    const sanitizeHex = (v: string) =>
      v.replace(/[^0-9a-fA-F]/g, "").toUpperCase().slice(0, 6);
    // 영문자 전체 + 숫자를 허용하려면 정규식을 /[^0-9a-zA-Z]/g 로 바꾸세요

    const isValidHex = (v: string) => /^([0-9A-F]{3}|[0-9A-F]{6})$/i.test(v);

    const handleHexChange = (index: number, value: string) => {
      const hex = sanitizeHex(value);
      setColors((prev) =>
        prev.map((c, i) => (i === index ? { ...c, hex } : c))
      );
    };


  return (
    <>
      <section className="edit-container">
        <div className="edit-wrap">
          <div className="left">
            <div className="add-identity">
              <form method="Post" className="form">
                <div className="add">
                  <div className="input text-input comm-put">
                    <input
                      type="text"
                      className="input"
                      placeholder="팔레트 이름(필수)"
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
                    {isDropdownOpen && (
                        <div className="tag-dropdown">
                          <ul className="tag-list">
                            <li className="tag" data-select="selected">
                              <p>UI/UX</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>차분한</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>Brending</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>일러스트</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>인테리어</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>패션</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>Snow</p>
                              <TagPlus />
                            </li>
                            <li className="tag" data-select="not-selected">
                              <p>Cafe</p>
                              <TagPlus />
                            </li>
                          </ul>
                        </div>
                    )}
                  </div>
                  <div className="input select comm-put">
                    <input
                      type="text"
                      className="input"
                      placeholder="색상 톤 입력"
                    />
                  </div>
                </div>
                <div className="selected-tag">
                    <div className="selected-label"><p>선택된 카테고리</p></div>
                    <div className="selected-form">

                        <div className="added-tg">
                            <p>차분한</p>
                            <div className="cancel"><TagCancel/></div>
                        </div>
                        <div className="added-tg">
                            <p>Brending</p>
                            <div className="cancel"><TagCancel/></div>
                        </div>
                        <div className="added-tg">
                            <p>일러스트</p>
                            <div className="cancel"><TagCancel/></div>
                        </div>

                    </div>
                </div>
              </form>
            </div>
            <div className="color-control">       
                <section className="color-scheme">
                    <div className="txt-wrap">
                        <div className="txt-box"><p className="txt">팔레트 색상구성 (5컬러 조합)</p></div>
                        <div className="txt-box reset"><Return/><p className="txt">초기화</p></div>
                    </div>
                    <div className="set">
                        {colors.map((c, i) => (
                          <div className="color-box" key={c.key}>
                            <div
                              className={`color ${c.key}`}
                              style={{ background: isValidHex(c.hex) ? `#${c.hex}` : "#ffffff" }}
                            ></div>
                            <div className="hex-input">
                              <input
                                type="text"
                                value={c.hex}
                                onChange={(e) => handleHexChange(i, e.target.value)}
                                onCompositionEnd={(e) => handleHexChange(i, e.currentTarget.value)}
                                maxLength={6}
                                placeholder="Hex코드로 입력"
                                inputMode="text"
                                autoComplete="off"
                                spellCheck={false}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                </section>
                <section className="color-preview-wrap">
                    <div className='txt-row'>
                        <p className='txt'>실시간 프리뷰</p>
                    </div>
                    <div className='styles-wrap'>
                        <div className='styles left-styles' style={{background:"#f4f4f4"}}>
                            <div className='compatible'>
                                <div className='background-hex' style={{background:"#181818"}}>
                                    <p style={{color:"#f4f4f4"}}>Bacground: <span>#F4F4F4</span></p>
                                </div>
                                <div className='compatible-sample'>
                                    <div className='circle main-point' style={{background:"#E46344"}}></div>
                                    <div className='circle sub-point ' style={{background:"#AC1DFF"}}></div>
                                    <div className='circle sub-background ' style={{background:"#181818"}}></div>
                                </div>
                            </div>
                            <div className='main-txt'>
                                <p className='large-txt'>Style Preview</p>
                                <p className='small-txt'>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                            </div>
                        </div>
                        <div className='styles right-styles'>
                            <div className='top  side-box  comm-box'>
                                <div className='button-samples'>
                                    <div className='comm-btn main-point'
                                    style={{background:"#E46344"}}><p>Button Color</p></div>
                                    <div className='comm-btn sub-point'
                                    style={{background:"#AC1DFF"}}><p>Button Color</p></div>
                                    <div className='comm-btn divider'
                                    style={{background:"#181818"}}><p>Button Color</p></div>
                                </div>
                            </div>
                            <div className='middle sub-background comm-box' style={{background:"#181818"}}>
                                <div className='txt'>
                                    <p className='guide-hex'>Sub Background: <span className='bold'>#181818</span></p>
                                    <p className='lorem'>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
                                </div>
                                <div className='sub-compatible'>
                                    <div className="compatible-btn main-point" style={{background:"#E46344"}}>#E46344</div>
                                    <div className="compatible-btn sub-point" style={{background:"#AC1DFF"}}>#AC1DFF</div>
                                </div>
                            </div>
                            <div className='bottom side-box comm-box'>
                                <div className='icon-box'>
                                    <div className='i i-main-point' 
                                    style={{background:"#E46344"}}><Icon3/></div>
                                    <div className='i i-sub-point' 
                                    style={{background:"#AC1DFF"}}><Icon2/></div>
                                    <div className='i i-sub-background' 
                                    style={{background:"#181818"}}><Icon1/></div>
                                </div>
                                <div className='add-library'>
                                    <Plus/>
                                    <p className='add-btn'>색상 추가</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

            </div>
          </div>
          <div className="right">
                <ColorPickerRightPanel/>
          </div>
        </div>
      </section>
    </>
  );
}