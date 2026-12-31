import "../../styles/gradients/controller.css";

export default function Angle() {
    return(
        <>
            <p className="label">Angle</p>
            <div className="controller">
                <div className="range flex">

                    <input type="text" className="input-angle"/>
                    <div className="range-bar">
                        <div className="bar">
                            
                        </div>
                    </div>

                </div>
                <div className="range-step flex"></div>
            </div>
        </>
    )
}