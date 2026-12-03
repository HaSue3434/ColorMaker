import { BrowserRouter, Routes, Route, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Header from "./component/header/header";
import Sidebar from "./component/sidebar/sidebar";
import Main from "./component/main-contents/main";
import LibraryPage from "./component/library/Library";
import CreatePage from "./component/create/create";
import NotFound from "./component/404/404";

import "./common.css";

const KNOWN_PATHS = ["/", "/library", "/create"];

function Layout() {
  const { pathname } = useLocation();
  const isNotFound = !KNOWN_PATHS.includes(pathname);

  return (
    <section id="center">
      <Sidebar />

      <div className="container">
        {!isNotFound && <Header />}
        <Outlet />
      </div>
    </section>
  );
}

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Main />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="create" element={<CreatePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>

      <Toaster
        position="bottom-right"
        reverseOrder={true}
        toastOptions={{
          duration: 10500,
        }}
      />
    </>
  );
}

export default App;