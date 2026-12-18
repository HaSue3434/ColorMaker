import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";

/**
 * 로그인 상태 + 어드민 여부
 *
 * const { user, isAdmin, loading } = useAuth();
 * user     : 로그인한 사용자 (없으면 null)
 * isAdmin  : profiles.role === 'admin'
 * loading  : 로그인 상태 확인 중
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let cancelled = false;

    const apply = async (session: Session | null) => {
      const nextUser = session?.user ?? null;
      let admin = false;
      if (nextUser) {
        const { data } = await client
          .from("profiles")
          .select("role")
          .eq("id", nextUser.id)
          .maybeSingle();
        admin = data?.role === "admin";
      }
      if (cancelled) return;
      setUser(nextUser);
      setIsAdmin(admin);
      setLoading(false);
    };

    client.auth.getSession().then(({ data }) => apply(data.session));

    // 로그인 / 로그아웃 시 갱신
    // (콜백 안에서 바로 Supabase를 호출하면 멈출 수 있어 setTimeout 으로 한 번 미룸)
    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => apply(session), 0);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, isAdmin, loading };
}