import { useState } from "react";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../hooks/useAuth";

import Google from "../../assets/Icons/google.svg?react";
import Logout from "../../assets/Icons/logout.svg?react";

import "../../styles/sidebar/sidebar.css"

export default function GoogleLogin() {
  const { user, loading } = useAuth();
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
        <>
            <div className="auth-user">
                <div className="user">
                    <div className="profile"></div>
                    <div className="user-nickname">{user.email}</div>
                </div>
                <div className="logout-btn" onClick={handleLogout}>
                    <button type="button" className="auth-btn logout">
                      로그아웃
                      <Logout/>
                    </button>
                </div>
            </div>
        </>
    );
  }

  return (
    <div className="auth-box"  onClick={handleLogin}>
        <Google/>
        <button type="button" className="auth-btn is-google">
          구글로 로그인
        </button>
        {error && <p className="auth-error">{error}</p>}
    </div>
  );
}
