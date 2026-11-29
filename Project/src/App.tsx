import Header from "./component/header/header"
import Sidebar from "./component/sidebar/sidebar"
import Main from "./component/main-contents/main"

import "./common.css"
import "./styles/common.css"

function App() {

  return (
    <>
        <section id="center">
            <Sidebar/>

            <div className="container">
                <Header/>
                <Main/>
            </div>

        </section>
    </>
  )
}

export default App
