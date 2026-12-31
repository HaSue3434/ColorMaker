import "../../styles/gradients/recommendGradient.css"

export default function RecommendGrandient() {
    return(
        <>
            <div className="recommend-gradients">
                <div className="recommend-header">
                    <p className="recomm-title">Recomend Gradients</p>
                    <p className="recomm-sub">Click to edit</p>
                </div>
                <div className="gradient-list">
                    <div className="gradient-card">

                        <div className="gradient-frame">
                            <div className="gradient"
                            style={{background:"linear-gradient(90deg, #E46344 0%, #AC1DFF 100%)"}}></div>
                        </div>

                        <div className="card-footer">
                            <div className="gradient-infor">
                                <div className="gradient-name"><p className="name">Gradient name</p></div>
                                <div className="gradient-attribute">
                                    <div className="type"><p>Linear</p></div>

                                    <div className="colors">
                                        <div className="color1 color" 
                                        style={{background:"#E46344"}}></div>
                                        <div className="color2 color"
                                        style={{background:"#AF6EFF"}}></div>
                                    </div>
                                    
                                </div>
                            </div>
                            <div></div>
                        </div>

                    </div>
                    <div className="gradient-card">
                        <div className="gradient"></div>
                        <div className="gradient-infor"></div>
                    </div>
                    <div className="gradient-card">
                        <div className="gradient"></div>
                        <div className="gradient-infor"></div>
                    </div>
                    <div className="gradient-card">
                        <div className="gradient"></div>
                        <div className="gradient-infor"></div>
                    </div>
                </div>
            </div>
        </>
    )
}