import { useSyncExternalStore } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";

/**
 * 로그인 상태 + 어드민 여부
 *
 * const { user, profile, isAdmin, loading } = useAuth();
 * user     : 로그인한 사용자 (없으면 null)
 * profile  : 이름 / 프로필 사진 (profiles 테이블 → 없으면 구글 계정 정보)
 * isAdmin  : profiles.role === 'admin'
 * loading  : 로그인 상태 확인 중
 *
 * 여러 컴포넌트에서 써도 세션 확인 / 프로필 조회는 앱 전체에서 한 번만 (공유 저장소)
 */
export interface UserProfile {
  name: string;
  avatarUrl: string | null;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
}

/** 표시용 이름 / 프로필 사진 정하기 */
function toProfile(
  user: User,
  row: { nickname: string | null; avatar_url: string | null } | null
): UserProfile {
  const meta = user.user_metadata ?? {};
  const name =
    row?.nickname ||
    meta.full_name ||
    meta.name ||
    user.email?.split("@")[0] ||
    "사용자";
  const avatarUrl = row?.avatar_url || meta.avatar_url || meta.picture || null;
  return { name, avatarUrl };
}

let state: AuthState = { user: null, profile: null, isAdmin: false, loading: Boolean(supabase) };
const listeners = new Set<() => void>();
/** 프로필을 불러왔거나 불러오는 중인 사용자 id (같은 사용자면 다시 조회하지 않음) */
let profileFor: string | null = null;

function setState(next: Partial<AuthState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

async function apply(session: Session | null) {
  if (!supabase) return;
  const nextUser = session?.user ?? null;

  if (!nextUser) {
    profileFor = null;
    setState({ user: null, profile: null, isAdmin: false, loading: false });
    return;
  }
  // 토큰 갱신 / 첫 로딩 이벤트 등 같은 사용자면 프로필은 다시 조회하지 않음
  if (profileFor === nextUser.id) {
    if (state.user?.id === nextUser.id) setState({ user: nextUser });
    return;
  }

  profileFor = nextUser.id;
  const { data } = await supabase
    .from("profiles")
    .select("role, nickname, avatar_url")
    .eq("id", nextUser.id)
    .maybeSingle();
  if (profileFor !== nextUser.id) return; // 그 사이 로그아웃 / 다른 계정으로 바뀜

  setState({
    user: nextUser,
    profile: toProfile(nextUser, data),
    isAdmin: data?.role === "admin",
    loading: false,
  });
}

let initialized = false;
function init() {
  if (initialized || !supabase) return;
  initialized = true;
  const client = supabase;
  client.auth.getSession().then(({ data }) => apply(data.session));
  // 로그인 / 로그아웃 시 갱신
  // (콜백 안에서 바로 Supabase를 호출하면 멈출 수 있어 setTimeout 으로 한 번 미룸)
  client.auth.onAuthStateChange((_event, session) => {
    setTimeout(() => apply(session), 0);
  });
}

const subscribe = (listener: () => void) => {
  init();
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => state;

export function useAuth() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
