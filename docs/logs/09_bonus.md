# 보너스: 인증, 전역 상태, 성능

- 실행 시각: 2026-12-12 19:55:42 KST
- 스크립트: `scripts/09_bonus.sh`


## 코드

```text
$ grep -n -E 'createContext|onAuthStateChange|signInWithPassword|signUp|signOut|useMemo' src/context/AuthContext.jsx
3:import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
8:const AuthContext = createContext(null);
21:    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
30:    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
35:  const signUp = useCallback(async ({ email, password }) => {
36:    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
44:  const signOut = useCallback(async () => {
45:    await supabase.auth.signOut();
48:  // value 객체를 useMemo로 고정 → user/ready가 바뀔 때만 구독 컴포넌트가 다시 그려진다
49:  const value = useMemo(() => ({ user, ready, signIn, signUp, signOut }), [user, ready, signIn, signUp, signOut]);
```

```text
$ grep -n -E 'Navigate|state=' src/components/layout/ProtectedRoute.jsx
3:import { Navigate, Outlet, useLocation } from 'react-router-dom';
11:  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
```

```text
$ grep -n -E memo src/components/til/TilCard.jsx src/pages/ProfilePage.jsx
src/components/til/TilCard.jsx:2:// React.memo: 같은 til이면 다시 그리지 않는다 (검색어를 칠 때 카드 수십 장이 매번 다시 그려지는 것 방지)
src/components/til/TilCard.jsx:3:import { memo } from 'react';
src/components/til/TilCard.jsx:24:export default memo(TilCard);
```


## 브라우저: 보호 라우트, 로그인 실패/성공, 새로고침 유지, 회원가입, React.memo

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py auth

[보너스: 로그인(Supabase Auth 흐름), 전역 상태(Context), 보호 라우트]
✅ 로그인 안 하고 /profile → /login 으로 보냄
✅ 어디로 가려 했는지 안내
✅ 틀린 비밀번호 → '이메일 또는 비밀번호가 맞지 않습니다.'
✅ 로그인 성공 → 원래 가려던 /profile 로
✅ Context 전역 상태: 헤더(로그아웃)와 내 정보(이메일)가 같은 user
✅ 새로고침해도 로그인 유지 (브라우저 저장소의 세션)
✅ 로그인 상태로 /login 가면 목록으로
✅ 로그아웃 뒤 /tils/new → 다시 로그인 화면
✅ 회원가입: 비밀번호 5자 → 6자 이상 에러
✅ 회원가입 성공 → 바로 로그인 + 알림
✅ 이미 있는 이메일로 가입 → 안내

[보너스: 성능 최적화 (React.memo)]
✅ 검색어 입력 중 같은 카드 12장은 DOM이 바뀌지 않음  (0)

[결과] 12/12 통과
```


## 결과

- 확인 통과: 12개, 실패: 0개
