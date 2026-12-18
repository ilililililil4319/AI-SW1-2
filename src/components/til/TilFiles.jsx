// TilFiles — 상세 화면 아래 "첨부 자료" 칸. 내 글일 때만 보인다(첨부 자료는 올린 사람만 볼 수 있음).
// 올리기(버튼 또는 끌어다 놓기) → 목록 → 이름을 누르면 FileViewer로 화면에 펼치기, 삭제는 한 번 더 묻기.
import { useEffect, useRef, useState } from 'react';
import { useTilFiles } from '../../hooks/useTilFiles.js';
import { FILE_ACCEPT, FILE_MAX_MB, fileKind, formatSize, KIND_ICON } from '../../lib/fileRules.js';
import { formatDate } from '../../lib/format.js';
import { todayString } from '../../lib/validate.js';
import StatusView from '../ui/StatusView.jsx';
import ConfirmButton from '../ui/ConfirmButton.jsx';
import FileViewer from './FileViewer.jsx';

export default function TilFiles({ tilId, userId }) {
  const { status, files, error, reload, upload, addFiles, removeFile, clearUploadErrors } = useTilFiles(tilId, userId);
  const [openId, setOpenId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [dragging, setDragging] = useState(false);
  const opened = files.find((f) => f.id === openId) ?? null;

  // 상세 화면에 들어오면 첫 번째 첨부 자료를 바로 펼쳐 둔다 (누르지 않아도 내용이 보이게, 처음 한 번만)
  const autoOpened = useRef(false);
  useEffect(() => {
    if (status === 'success' && !autoOpened.current) {
      autoOpened.current = true; // 처음 불러왔을 때 한 번만 (나중에 올린 파일은 올리기 쪽에서 펼침)
      if (files.length > 0) setOpenId(files[0].id);
    }
  }, [status, files]);

  const handlePick = async (event) => {
    const picked = event.target.files;
    clearUploadErrors();
    const added = await addFiles(picked);
    event.target.value = ''; // 같은 파일을 다시 골라도 올라가게 비워 둔다
    if (added.length === 1) setOpenId(added[0].id); // 하나만 올렸으면 바로 펼쳐 보기
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setDragging(false);
    if (upload.busy) return;
    clearUploadErrors();
    const added = await addFiles(event.dataTransfer.files);
    if (added.length === 1) setOpenId(added[0].id);
  };

  const handleDelete = async (file) => {
    setDeletingId(file.id);
    setDeleteError('');
    try {
      await removeFile(file);
      if (openId === file.id) setOpenId(null);
    } catch (err) {
      setDeleteError(`"${file.name}" 삭제하지 못했습니다. ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      className={`files${dragging ? ' files-dragging' : ''}`}
      aria-labelledby="files-title"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="files-head">
        <h2 id="files-title" className="files-title">
          첨부 자료 {status === 'success' && <span className="muted">({files.length})</span>}
        </h2>
        <label className={`btn btn-primary${upload.busy ? ' is-disabled' : ''}`}>
          {upload.busy ? <span className="spinner spinner-sm" aria-hidden="true" /> : '＋'} 파일 올리기
          <input
            className="visually-hidden"
            type="file"
            multiple
            accept={FILE_ACCEPT}
            disabled={upload.busy || status === 'error'}
            onChange={handlePick}
            aria-label="첨부할 파일 고르기"
          />
        </label>
      </div>
      <p className="muted files-help">
        PDF, 사진, 글 파일(txt, md)은 화면에서 바로 볼 수 있어요. 파일 하나 {FILE_MAX_MB}MB까지, 여기에 끌어다 놓아도 돼요.
        첨부 자료는 나만 볼 수 있어요.
      </p>

      {upload.busy && (
        <p className="files-progress" role="status" aria-live="polite">
          올리는 중 ({upload.done + 1}/{upload.total}) {upload.current}
        </p>
      )}
      {upload.errors.length > 0 && (
        <div className="form-banner" role="alert">
          <strong>올리지 못한 파일이 있습니다.</strong>
          <ul className="files-errors">
            {upload.errors.map((message) => <li key={message}>{message}</li>)}
          </ul>
        </div>
      )}
      {deleteError && <div className="form-banner" role="alert">{deleteError}</div>}

      <StatusView
        status={status}
        error={error}
        onRetry={reload}
        isEmpty={files.length === 0}
        emptyMessage="아직 올린 자료가 없어요."
        loadingMessage="첨부 자료를 불러오는 중…"
      >
        <ul className="file-list">
          {files.map((file) => {
            const kind = fileKind(file.name, file.mime);
            const isOpen = file.id === openId;
            return (
              <li key={file.id} className={`file-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="file-open"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : file.id)}
                >
                  <span className="file-icon" aria-hidden="true">{KIND_ICON[kind]}</span>
                  <span className="file-label">
                    <span className="file-name">{file.name}</span>
                    {/* 올린 시각은 세계 표준시로 저장됨 → 내 컴퓨터 시간대 날짜로 바꿔 보여 준다 */}
                    <span className="muted file-meta">{formatSize(file.size)} · {formatDate(todayString(new Date(file.created_at)))}</span>
                  </span>
                </button>
                <ConfirmButton
                  label="삭제"
                  question="이 파일을 지울까요?"
                  confirmLabel="지우기"
                  loading={deletingId === file.id}
                  onConfirm={() => handleDelete(file)}
                />
              </li>
            );
          })}
        </ul>
      </StatusView>

      {opened && <FileViewer key={opened.id} file={opened} onClose={() => setOpenId(null)} />}
    </section>
  );
}
