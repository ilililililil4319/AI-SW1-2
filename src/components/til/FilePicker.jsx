// FilePicker — 쓰기·수정 화면의 "첨부 파일" 칸. 여기서는 고르기만 하고, 실제 올리기는 저장 버튼을 누른 뒤에 한다.
// (파일은 어느 글에 붙을지 글 번호가 있어야 올릴 수 있는데, 새 글은 저장해야 번호가 생기기 때문)
// props: files(고른 파일 목록), onChange(새 목록), disabled
import { useState } from 'react';
import { checkFile, FILE_ACCEPT, FILE_MAX_MB, fileKind, formatSize, KIND_ICON } from '../../lib/fileRules.js';

const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export default function FilePicker({ files, onChange, disabled }) {
  const [problems, setProblems] = useState([]);
  const [dragging, setDragging] = useState(false);

  const add = (list) => {
    const next = [...files];
    const found = [];
    for (const file of Array.from(list ?? [])) {
      const problem = checkFile(file);
      if (problem) found.push(problem);
      else if (!next.some((f) => sameFile(f, file))) next.push(file); // 같은 파일을 두 번 고르면 한 번만
    }
    setProblems(found);
    onChange(next);
  };

  return (
    <div
      className={`field picker${dragging ? ' files-dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) add(e.dataTransfer.files);
      }}
    >
      <div className="picker-head">
        <span className="field-label">첨부 파일 <span className="muted">(선택)</span></span>
        <label className={`btn btn-secondary${disabled ? ' is-disabled' : ''}`}>
          ＋ 파일 고르기
          <input
            className="visually-hidden"
            type="file"
            multiple
            accept={FILE_ACCEPT}
            disabled={disabled}
            aria-label="첨부할 파일 고르기"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = ''; // 같은 파일을 다시 골라도 반응하게
            }}
          />
        </label>
      </div>
      <p className="muted files-help">
        PDF, 사진, 글 파일은 저장한 뒤 상세 화면에서 바로 볼 수 있어요. 파일 하나 {FILE_MAX_MB}MB까지, 여기에 끌어다 놓아도 돼요. 나만 볼 수 있어요.
      </p>

      {problems.length > 0 && (
        <ul className="field-error picker-problems" role="alert">
          {problems.map((message) => <li key={message}>{message}</li>)}
        </ul>
      )}

      {files.length > 0 && (
        <ul className="file-list">
          {files.map((file) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`} className="file-item picker-item">
              <span className="file-icon" aria-hidden="true">{KIND_ICON[fileKind(file.name, file.type)]}</span>
              <span className="file-label">
                <span className="file-name">{file.name}</span>
                <span className="muted file-meta">{formatSize(file.size)}</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost picker-remove"
                disabled={disabled}
                aria-label={`${file.name} 빼기`}
                onClick={() => onChange(files.filter((f) => !sameFile(f, file)))}
              >
                빼기
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
