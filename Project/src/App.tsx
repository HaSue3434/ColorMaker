import { BrowserRouter, Routes, Route, Outlet, useLocation, Navigate } from "react-router-dom";
import { useRef } from "react";
import { Toaster } from "react-hot-toast";

import Header from "./component/header/header";
import Sidebar from "./component/sidebar/sidebar";
import Main from "./component/main-contents/main";
import LibraryPage from "./component/library/library";
import CreatePage from "./component/create/create";
import GradientMaker from "./pages/gradients/gradients";
import usePageFadeIn from "./hooks/usePageFadeIn";
import useRouteTransition from "./hooks/useRouteTransition";
import PageLoader from "./component/common/PageLoader";

import "./common.css";

const KNOWN_PATHS = ["/", "/library", "/create","/gradients"];

/** 페이지마다 바뀌는 부분: 헤더 + 본문 */
function Layout() {
  const { pathname } = useLocation();
  const isNotFound = !KNOWN_PATHS.includes(pathname);

  return (
    <div className="container">
      {!isNotFound && <Header />}
      <Outlet />
    </div>
  );
}

function AppRoutes() {
  const centerRef = useRef<HTMLElement>(null);

  // 페이지 로딩이 끝나면 사이드바 → 헤더 → 본문 순서로 fade in
  usePageFadeIn(centerRef, ":scope > :not(.container), :scope > .container > *");

  // 페이지 이동 시 헤더 + 본문 fade out → fade in
  const location = useRouteTransition("#center > .container > *");

  return (
    <main id="center" ref={centerRef}>
      {/* 사이드바는 페이지 전환 밖에 둠 → 깜빡이지 않음 */}
      <Sidebar />

      <Routes location={location}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Main />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="create" element={<CreatePage />} />
          <Route path="gradients" element={<GradientMaker />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </main>
  );
}

function App() {
  return (
    <>
        <PageLoader />
        <BrowserRouter>
          <AppRoutes />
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