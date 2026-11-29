import "../../common.css"
import "../../styles/sidebar/sidebar.css"
import Logo from "../../assets/logo/logo.svg?react"
import Tap from "../../assets/icons/tap.svg?react"
import Plus from "../../assets/icons/plus_white.svg?react"

import Books from "../../assets/icons/books.svg?react"
import Fire from "../../assets/icons/fire.svg?react"
import Palette from "../../assets/icons/Palette.svg?react"
import Delete from "../../assets/icons/trash.svg?react"



export default function Sidebar() {
  return (
    <aside id="sidebar">
        <div className = "sidebar-content">
            {/* sidebar main contents */}
            <div className = "side-main side-wrap">
                <div className="side-head">

                    <div className="side-header">
                        <div className="logo">
                            <Logo />
                        </div>
                        <div className="tab">
                            <Tap />
                        </div>
                    </div>

                    <div className="user-info"></div>

                </div>
                <div className="side-body">
                    <div className="new-palette-btn">
                        <div><Plus height={18} width={18}/></div>
                        <div><p>New Palette</p></div>
                    </div>
                    <div className="nav">
                        <ul>
                            <li className = "side-tap library">
                                <div className="left">
                                    <Books />
                                    <p className = "txt-l">Library</p>
                                </div>
                                <div className="right r-c r-info">
                                    <span className="count">0</span>
                                </div>
                            </li>
                            <li className = "side-tap trend current" data-current={true}>
                                <div className="left">
                                    <Fire />
                                    <p className="txt-l">Trend Palettes</p>
                                </div>
                                <div className="right trend-year-r r-info">
                                    <span className="trend-year">2026</span>
                                </div>
                            </li>
                            <li className = "side-tap new-color">
                                <div className="left">
                                    <Palette />
                                    <p className="txt-l">New Color</p>
                                </div>
                                <div className="right r-c r-info">
                                    <span className="count">0</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            {/* sidebar footer */}
            <div className="footer side-wrap">
                <div className="del-wrap">
                    <div className = "del-box">
                        <div className="t-left">
                            <Delete/>
                            <span className="txt-l">Delete</span>
                        </div>
                        <div className="t-right trash-count r-c r-info">
                            <span className="count">0</span>
                        </div>
                    </div>
                </div>
                <div className="cloud"></div>
            </div>
        </div>
    </aside>
  );
}


