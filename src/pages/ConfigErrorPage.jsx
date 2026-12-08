// ConfigErrorPage — 환경 변수가 빠졌을 때 (.env 없음, Vercel에 등록 안 함) 이유를 바로 알려 준다
export default function ConfigErrorPage({ missing }) {
  return (
    <main className="main container">
      <section className="state state-error" role="alert">
        <p className="state-icon" aria-hidden="true">⚙️</p>
        <h1 className="state-title">환경 변수 설정이 빠졌습니다</h1>
        <p>없는 값: <code>{missing.join(', ')}</code></p>
        <p className="state-reason">
          내 PC: <code>.env.example</code>을 복사해 <code>.env</code>를 만들고 값을 채운 뒤 <code>npm run dev</code>를 다시 실행하세요.
          <br />
          배포: Vercel → Settings → Environment Variables에 등록한 뒤 Redeploy 하세요.
        </p>
      </section>
    </main>
  );
}
