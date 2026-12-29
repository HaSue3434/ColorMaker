import { BrowserRouter, Routes, Route, Outlet, useLocation,Navigate  } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Header from "./component/header/header";
import Sidebar from "./component/sidebar/sidebar";
import Main from "./component/main-contents/main";
import LibraryPage from "./component/library/library";
import CreatePage from "./component/create/create";
import GradientMaker from "./pages/gradients/gradients"
import "./common.css";

const KNOWN_PATHS = ["/", "/library", "/create"];

function Layout() {
  const { pathname } = useLocation();
  const isNotFound = !KNOWN_PATHS.includes(pathname);

  return (
    <main id="center">
        <Sidebar />
    
        <div className="container">
          {!isNotFound && <Header />}
          <Outlet />
        </div>
    </main>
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
            <Route path="gradients" element={<GradientMaker />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>

      <Toaster
        position="bottom-right"
        reverseOrder={true}
        toastOptions={{
          duration: 3000,
        }}
      />
    </>
  );
}

export default App;