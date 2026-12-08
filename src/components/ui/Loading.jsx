// Loading — 불러오는 중 스피너. props: message
export default function Loading({ message = '불러오는 중…' }) {
  return (
    <div className="state state-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
