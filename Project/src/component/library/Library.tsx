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
                        <div className="paletted-card comm-card">
                            <div className="palette">

                                <div className="p-color">
                                    <div className="hex-code" style={{background:"#d3d3d3"}}>

                                    </div>
                                </div>
                                <div className="p-color">
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color">
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color">
                                    <div className="hex-code">

                                    </div>
                                </div>
                                <div className="p-color">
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