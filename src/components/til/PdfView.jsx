// PdfView — PDF를 TIL 노트가 직접 쪽마다 그림(canvas)으로 그려서 보여 준다 (pdf.js 사용).
// 브라우저의 PDF 보기(iframe)는 휴대폰이나 설정에 따라 화면에 안 나오고 내려받기로 넘어갈 수 있어서 이렇게 한다.
// pdf.js는 크기가 커서, PDF를 처음 열 때만 불러온다 (import()) → 다른 화면은 느려지지 않음.
import { useEffect, useRef, useState } from 'react';
import { logState } from '../../lib/debug.js';
import Loading from '../ui/Loading.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Button from '../ui/Button.jsx';

const BATCH = 20; // 한 번에 그리는 쪽 수 (큰 PDF도 처음엔 20쪽만 → 빠르게 보임)

let pdfjsPromise = null;
function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(
      ([pdfjs, worker]) => {
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default; // 무거운 해석은 별도 일꾼(worker)이 한다
        return pdfjs;
      },
    );
  }
  return pdfjsPromise;
}

export default function PdfView({ url, name }) {
  const [state, setState] = useState({ status: 'loading', pages: 0, error: null });
  const [shown, setShown] = useState(BATCH);
  const [retry, setRetry] = useState(0);
  const docRef = useRef(null);
  const pagesRef = useRef(null);

  // 1) PDF 파일을 받아서 열기
  useEffect(() => {
    let ignore = false;
    let task = null; // 불러오기 작업: 화면을 떠나면 이걸로 정리(destroy)한다
    setState({ status: 'loading', pages: 0, error: null });
    setShown(BATCH);
    (async () => {
      try {
        const pdfjs = await loadPdfjs();
        const response = await fetch(url);
        if (!response.ok) throw new Error(`파일을 받지 못했습니다. (${response.status})`);
        const data = new Uint8Array(await response.arrayBuffer());
        const cdn = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}`;
        // cMap: 한글처럼 글꼴이 PDF 안에 없는 글자를 그릴 때 필요한 표
        if (ignore) return undefined;
        task = pdfjs.getDocument({ data, cMapUrl: `${cdn}/cmaps/`, cMapPacked: true, standardFontDataUrl: `${cdn}/standard_fonts/` });
        const doc = await task.promise;
        if (ignore) return undefined;
        docRef.current = doc;
        setState({ status: 'success', pages: doc.numPages, error: null });
        logState('pdf.status', `success (${doc.numPages}쪽)`);
      } catch (error) {
        if (ignore) return undefined;
        const message = /password/i.test(error?.name ?? '') ? '암호가 걸린 PDF라서 화면에 그릴 수 없어요. 내려받아서 열어 주세요.'
          : error.message?.startsWith('파일') ? error.message
            : 'PDF를 화면에 그리지 못했어요. 파일이 손상됐을 수 있어요. 내려받아서 열어 주세요.';
        setState({ status: 'error', pages: 0, error: { kind: 'unknown', message } });
        logState('pdf.status', `error (${error?.name ?? ''})`);
      }
      return undefined;
    })();
    return () => {
      ignore = true;
      docRef.current = null;
      task?.destroy().catch(() => {});
    };
  }, [url, retry]);

  // 2) 쪽마다 canvas에 그리기 (보이는 칸 너비에 맞추고, 화면이 선명하도록 devicePixelRatio 반영)
  useEffect(() => {
    const doc = docRef.current;
    const box = pagesRef.current;
    if (state.status !== 'success' || !doc || !box) return undefined;
    let cancelled = false;
    const tasks = [];
    (async () => {
      const width = Math.max(240, box.clientWidth);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const canvases = box.querySelectorAll('canvas');
      for (let n = 1; n <= Math.min(shown, doc.numPages) && !cancelled; n += 1) {
        const canvas = canvases[n - 1];
        if (!canvas || canvas.dataset.drawn === String(width)) continue;
        const page = await doc.getPage(n);
        if (cancelled) return;
        const scale = width / page.getViewport({ scale: 1 }).width;
        const viewport = page.getViewport({ scale: scale * ratio });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
        const task = page.render({ canvas, viewport });
        tasks.push(task);
        try {
          await task.promise;
          canvas.dataset.drawn = String(width);
        } catch {
          return; // 화면을 떠나서 취소된 경우
        }
      }
      logState('pdf.drawn', `${Math.min(shown, doc.numPages)}쪽`);
    })();
    return () => {
      cancelled = true;
      tasks.forEach((t) => t.cancel());
    };
  }, [state, shown]);

  if (state.status === 'loading') return <Loading message="PDF를 펼치는 중…" />;
  if (state.status === 'error') return <ErrorState error={state.error} onRetry={() => setRetry((n) => n + 1)} />;

  const visible = Math.min(shown, state.pages);
  return (
    <div className="pdf-view">
      <p className="muted pdf-count">전체 {state.pages}쪽{visible < state.pages ? ` 중 ${visible}쪽까지` : ''}</p>
      <div className="pdf-pages" ref={pagesRef}>
        {Array.from({ length: visible }, (_, i) => (
          <figure key={i} className="pdf-page">
            <canvas aria-label={`${name} ${i + 1}쪽`} role="img" />
            <figcaption className="muted">{i + 1} / {state.pages}</figcaption>
          </figure>
        ))}
      </div>
      {visible < state.pages && (
        <div className="pdf-more">
          <Button variant="secondary" onClick={() => setShown((n) => n + BATCH)}>
            다음 {Math.min(BATCH, state.pages - visible)}쪽 더 보기
          </Button>
        </div>
      )}
    </div>
  );
}
