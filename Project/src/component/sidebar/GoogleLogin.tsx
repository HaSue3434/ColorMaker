import { useState } from "react";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../../hooks/useAuth";

import Google from "../../assets/icons/google.svg?react";
import Logout from "../../assets/icons/logout.svg?react";

import "../../styles/sidebar/sidebar.css"

export default function GoogleLogin() {

  const { user, profile, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  // 프로필 사진을 불러오지 못한 주소 (그때는 이름 첫 글자로 대체)
  const [brokenAvatar, setBrokenAvatar] = useState<string | null>(null);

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

  if (user && profile) {
    const showAvatar = profile.avatarUrl && profile.avatarUrl !== brokenAvatar;
    return (
        <>
            <div className="auth-user">
                <div className="user">
                    <div className="profile">
                      {showAvatar ? (
                        <img
                          className="profile-img"
                          src={profile.avatarUrl!}
                          alt={`${profile.name} 프로필 사진`}
                          // 구글 프로필 사진은 referrer 가 있으면 막히는 경우가 있음
                          referrerPolicy="no-referrer"
                          onError={() => setBrokenAvatar(profile.avatarUrl)}
                        />
                      ) : (
                        <span className="profile-initial" aria-hidden="true">
                          {profile.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="user-nickname" title={user.email}>
                      {profile.name}
                    </div>
                </div>
                <div className="logout-btn" onClick={handleLogout}>
                    <button type="button" className="auth-btn logout">
                      Exit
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