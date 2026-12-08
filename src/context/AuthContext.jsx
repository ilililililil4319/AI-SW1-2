// AuthContext — 로그인한 사용자를 "전역 상태"로 관리한다 (보너스 1, 3).
// 헤더, 보호 라우트, 상세 화면(수정 버튼), 내 정보 화면이 props 전달 없이 같은 user를 본다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { AppError, authMessage } from '../lib/errors.js';
import { logState } from '../lib/debug.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false); // 저장된 로그인 정보를 다 읽었는지

  useEffect(() => {
    // 1) 새로고침해도 로그인 유지: 브라우저에 저장된 세션 읽기
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    // 2) 로그인/로그아웃이 일어나면 알려 달라고 구독
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      logState('auth.user', session?.user?.email ?? '없음');
    });
    return () => data.subscription.unsubscribe(); // 화면을 떠나면 구독 해제
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new AppError('auth', authMessage(error));
  }, []);

  // 회원가입: 이메일 인증이 꺼져 있으면 바로 로그인, 켜져 있으면 needsConfirm = true
  const signUp = useCallback(async ({ email, password }) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) throw new AppError('auth', authMessage(error));
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new AppError('auth', '이미 가입된 이메일입니다. 로그인해 주세요.');
    }
    return { needsConfirm: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  // value 객체를 useMemo로 고정 → user/ready가 바뀔 때만 구독 컴포넌트가 다시 그려진다
  const value = useMemo(() => ({ user, ready, signIn, signUp, signOut }), [user, ready, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth는 AuthProvider 안에서만 쓸 수 있습니다.');
  return context;
}
