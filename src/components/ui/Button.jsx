// Button — 모든 버튼의 모양을 통일한다.
// props: variant(primary | secondary | danger | ghost), loading(true면 스피너 + 비활성), 그 밖의 button 속성
export default function Button({ variant = 'primary', loading = false, disabled, children, type = 'button', ...rest }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="spinner spinner-sm" aria-hidden="true" />}
      {children}
    </button>
  );
}
