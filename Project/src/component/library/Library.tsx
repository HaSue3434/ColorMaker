import { useState } from "react";

import "../../common.css";
import "../../styles/common/palette_lab.css";
import "../../styles/library/library.css";
import LikeButton from "../common/LikeButton";

import CustomPalette from "../../assets/Icons/custom.svg?react";

import { getContrastTextColor } from "../../utils/color_constrast";

export default function LibraryPage(){
    return(
        <>
            <div className="main-container">
                <div className="wrap">
                    <div className="palette-explore">
                        <div className="palette-card comm-card">
                            <div className="palette">

                                <div className="p-color" style={{background:"#f9f9f9"}}>
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color" style={{background:"#181818"}}>
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color" style={{background:"#E46344"}}>
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color" style={{background:"#AC1DFF"}}>
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color" style={{background:"#E4E4E4"}}>
                                    <div className="hex-code">

                                    </div>
                                </div>

                            </div>
                            <div className="card-footer">
                                <div className="foot-l">
                                    <div className="palette-infor">
                                        <div className="palette-name">
                                            <p className="name">바다색·라임·카멜</p>
                                        </div>
                                        <div className="palette-tag">
                                            <p className="tag">#UI/UX</p>
                                            <p className="tag">#UI/UX</p>
                                            <p className="tag">#UI/UX</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="foot-r">
                                    
                                    <div className="custom btn foot-box">
                                      <CustomPalette />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}