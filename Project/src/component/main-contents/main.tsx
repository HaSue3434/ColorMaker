import "../../common.css"
import "../../styles/main/styles.css"

/*import ClickedHeart from "../../assets/Icons/clicked_ht.svg"*/
import NonClickedHt from "../../assets/Icons/non_clicked_ht.svg?react"

export default function Main(){
    return(
        <>  
            <div id="m-container">

                <div className="wrap">

                    <div className="banner-container">

                        <div className="main-handler">
                            <div className="txt-content">
                                <p className="eyebrow">2026 Color Forecast</p>
                                <h3 className="main-txt">가장 많이 저장된 팔레트</h3>
                                <p className="sub-txt">카드를 클릭하면 상단 프리뷰에 색조화가 즉시 적용되며, 색상을 눌러 코드를 복사할 수 있습니다.</p>  
                            </div>
                            {/* 공통으로 적용될 팔레트 카드 */}
                            <div className="palette-card comm-card">
                                <div className="palette">
                                    <div className="p-color" style={{backgroundColor: '#F4F4F4'}}><div className="hex-code">#F4F4F4</div></div>
                                    <div className="p-color" style={{backgroundColor: '#181818'}}><div className="hex-code">#181818</div></div>
                                    <div className="p-color" style={{backgroundColor: '#E46344'}}><div className="hex-code">#E46344</div></div>
                                    <div className="p-color" style={{backgroundColor: '#AC1DFF'}}><div className="hex-code">#AC1DFF</div></div>
                                    <div className="p-color" style={{backgroundColor: '#E4E4E4'}}><div className="hex-code">#E4E4E4</div></div>
                                </div>
                                <div className="card-footer">
                                    <div className="btn-l">
                                        <div className="tag-arr">
                                            
                                        </div>
                                        <div className="heart">
                                            <div className="ht-icon"><NonClickedHt /></div>
                                            <div className="ht-num">1.25K</div>
                                        </div>
                                    </div>
                                    <div className="btn-r"></div>
                                </div>
                            </div>
                            {/* 공통으로 적용될 팔레트 카드 */}

                        </div>
                        {/* preview section */}
                        <div className="banner-preview-wrap">

                        </div>
                    </div>

                    {/* other palettes */}
                </div>
                
            </div>
        </>
    )
}