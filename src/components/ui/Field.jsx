// Field — 라벨 + 입력칸 + (아래 한 줄: 왼쪽 에러 문구, 오른쪽 도움말) 을 묶는 틀. Input, Textarea, Select가 같이 쓴다.
// 아래 줄은 에러가 없어도 높이를 미리 잡아 둔다 → 에러가 나타날 때 아래 버튼이 밀려 클릭이 빗나가지 않게
// 에러는 화면 낭독기도 읽도록 aria-describedby로 입력칸과 연결
export default function Field({ id, label, error, hint, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      <div className="field-foot">
        <p className="field-error" id={`${id}-error`} role={error ? 'alert' : undefined}>
          {error}
        </p>
        {hint && <p className="field-hint">{hint}</p>}
      </div>
    </div>
  );
}
