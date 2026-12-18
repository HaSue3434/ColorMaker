import { useState } from "react";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../hooks/useAuth";

/**
 * 사이드바 로고 아래 구글 로그인 (OAuth)
 * - 로그아웃 상태: "구글로 로그인" 버튼
 * - 로그인 상태: 이메일 + (어드민이면 Admin 표시) + 로그아웃 버튼
 * 디자인은 클래스명(auth-*)에 맞춰 sidebar.css 에서 작성
 */
export default function GoogleLogin() {
  const { user, isAdmin, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (loading) return null;

  // 구글 로그인 화면으로 이동했다가 지금 페이지로 돌아옴
  const handleLogin = async () => {
    if (!supabase) {
      setError("Supabase 연결 설정(.env)이 없습니다.");
      return;
    }
    setError(null);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + window.location.pathname },
    });
    if (oauthError) setError(oauthError.message);
  };

  const handleLogout = async () => {
    await supabase?.auth.signOut();
  };

  if (user) {
    return (
      <div className="auth-box is-logged-in">
        <p className="auth-user">
          {user.email}
          {isAdmin && <span className="auth-badge">Admin</span>}
        </p>
        <button type="button" className="auth-btn" onClick={handleLogout}>
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <div className="auth-box">
      <button type="button" className="auth-btn is-google" onClick={handleLogin}>
        구글로 로그인
      </button>
      {error && <p className="auth-error">{error}</p>}
    </div>
  );
}
