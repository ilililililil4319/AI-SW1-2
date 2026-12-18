// FileViewer — 고른 첨부 파일을 화면에 펼친다. PDF는 쪽마다 그림으로(PdfView), 사진은 그림, 글 파일은 글자,
// 그 밖(한글·워드 등 브라우저가 못 여는 형식)은 내려받기 버튼. 주소는 1시간짜리 비공개 주소를 그때그때 받는다.
import { useEffect, useState } from 'react';
import { fileUrl } from '../../lib/fileApi.js';
import { AppError, toAppError } from '../../lib/errors.js';
import { fileKind, formatSize, KIND_ICON, TEXT_PREVIEW_MAX } from '../../lib/fileRules.js';
import { logState } from '../../lib/debug.js';
import Button from '../ui/Button.jsx';
import Loading from '../ui/Loading.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import PdfView from './PdfView.jsx';

export default function FileViewer({ file, onClose }) {
  const kind = fileKind(file.name, file.mime);
  const [view, setView] = useState({ status: 'loading', url: '', download: '', text: '', error: null });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let ignore = false;
    setView({ status: 'loading', url: '', download: '', text: '', error: null });
    logState('viewer.status', `loading (${file.name})`);
    (async () => {
      try {
        const [url, download] = await Promise.all([fileUrl(file), fileUrl(file, { download: true })]);
        let text = '';
        if (kind === 'text') {
          const response = await fetch(url);
          if (!response.ok) throw new Error(`파일을 읽지 못했습니다. (${response.status})`);
          const blob = await response.blob();
          text = await blob.slice(0, TEXT_PREVIEW_MAX).text();
          if (blob.size > TEXT_PREVIEW_MAX) text += '\n\n… (1MB까지만 보여 줍니다. 전체는 내려받아 보세요.)';
        }
        if (ignore) return;
        setView({ status: 'success', url, download, text, error: null });
        logState('viewer.status', `success (${kind})`);
      } catch (error) {
        if (ignore) return;
        const shown = error instanceof AppError || /^파일/.test(error.message) ? error : toAppError(error);
        setView({ status: 'error', url: '', download: '', text: '', error: shown });
        logState('viewer.status', 'error');
      }
    })();
    return () => {
      ignore = true;
    };
  }, [file, kind, retry]);

  return (
    <section className="file-viewer" aria-label={`${file.name} 보기`}>
      <div className="file-viewer-bar">
        <p className="file-viewer-name">
          <span aria-hidden="true">{KIND_ICON[kind]}</span> {file.name}
          <span className="muted"> · {formatSize(file.size)}</span>
        </p>
        <div className="file-viewer-actions">
          {view.status === 'success' && (
            <>
              <a className="btn btn-ghost" href={view.url} target="_blank" rel="noreferrer">새 창</a>
              <a className="btn btn-ghost" href={view.download}>내려받기</a>
            </>
          )}
          <Button variant="secondary" onClick={onClose}>닫기</Button>
        </div>
      </div>

      {view.status === 'loading' && <Loading message="파일을 여는 중…" />}
      {view.status === 'error' && <ErrorState error={view.error} onRetry={() => setRetry((n) => n + 1)} />}
      {view.status === 'success' && kind === 'pdf' && (
        <PdfView url={view.url} name={file.name} />
      )}
      {view.status === 'success' && kind === 'image' && (
        <img className="file-image" src={view.url} alt={file.name} />
      )}
      {view.status === 'success' && kind === 'text' && <pre className="file-text">{view.text}</pre>}
      {view.status === 'success' && kind === 'other' && (
        <div className="state">
          <p className="state-icon" aria-hidden="true">📎</p>
          <p className="state-title">이 형식은 브라우저에서 바로 열 수 없어요.</p>
          <p className="muted">내려받아서 한글·워드·파워포인트 같은 프로그램으로 열어 주세요.</p>
          <a className="btn btn-primary" href={view.download}>내려받기</a>
        </div>
      )}
    </section>
  );
}
