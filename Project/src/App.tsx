import { BrowserRouter, Routes, Route, Outlet, useLocation, Navigate } from "react-router-dom";
import { useRef } from "react";
import { Toaster } from "react-hot-toast";
import Success from "./assets/icons/success.svg?react";

import Header from "./component/header/Header";
import Sidebar from "./component/sidebar/Sidebar";
import Main from "./pages/main/Main";
import LibraryPage from "./pages/library/Library";
import CreatePage from "./pages/create/Create";
import GradientMaker from "./pages/gradients/Gradients";
import usePageFadeIn from "./hooks/usePageFadeIn";
import useRouteTransition from "./hooks/useRouteTransition";
import PageLoader from "./component/common/PageLoader";
import SearchPage from "./pages/search/Search";

import "./common.css";

const KNOWN_PATHS = ["/", "/library", "/create", "/gradients", "/search"];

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
          <Route path="search" element={<SearchPage />} />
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
            className: "app-toast",                 // 모든 toast 공통 클래스
            success: {
              icon: <Success className="app-toast-icon" />,   // 성공은 전부 같은 체크 아이콘
            },
            error: {
              className: "app-toast is-error",
            },
          }}
        />
    </>
  );
}

export default App;