// useTilFiles — 상세 화면의 첨부 자료: 목록 불러오기 + 올리기 + 지우기 상태를 한곳에서 관리하는 커스텀 훅
import { useCallback, useEffect, useState } from 'react';
import { deleteFile, fetchFiles, uploadFile } from '../lib/fileApi.js';
import { checkFile } from '../lib/fileRules.js';
import { logState } from '../lib/debug.js';

export function useTilFiles(tilId, userId) {
  const [state, setState] = useState({ status: 'loading', files: [], error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const [upload, setUpload] = useState({ busy: false, current: '', done: 0, total: 0, errors: [] });

  useEffect(() => {
    if (!tilId || !userId) return undefined;
    let ignore = false;
    setState((prev) => ({ ...prev, status: 'loading', error: null }));
    logState('files.status', 'loading');
    fetchFiles(tilId)
      .then((files) => {
        if (ignore) return;
        setState({ status: 'success', files, error: null });
        logState('files.status', `success (${files.length}개)`);
      })
      .catch((error) => {
        if (ignore) return;
        setState({ status: 'error', files: [], error });
        logState('files.status', `error (${error.kind})`);
      });
    return () => {
      ignore = true;
    };
  }, [tilId, userId, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // 여러 개를 골라도 하나씩 차례로 올린다 (하나가 실패해도 나머지는 계속)
  const addFiles = useCallback(
    async (fileList) => {
      const picked = Array.from(fileList ?? []);
      if (picked.length === 0) return [];
      const errors = [];
      const added = [];
      setUpload({ busy: true, current: '', done: 0, total: picked.length, errors: [] });
      for (const [index, file] of picked.entries()) {
        setUpload((u) => ({ ...u, current: file.name, done: index }));
        const problem = checkFile(file);
        if (problem) {
          errors.push(problem);
          continue;
        }
        try {
          const row = await uploadFile({ tilId, userId, file });
          added.push(row);
          setState((prev) => ({ ...prev, status: 'success', files: [...prev.files, row] }));
          logState('files.upload', `${file.name} 완료`);
        } catch (error) {
          errors.push(`"${file.name}": ${error.message}`);
          logState('files.upload', `${file.name} 실패 (${error.kind})`);
        }
      }
      setUpload({ busy: false, current: '', done: picked.length, total: picked.length, errors });
      return added;
    },
    [tilId, userId],
  );

  const removeFile = useCallback(async (file) => {
    await deleteFile(file); // 실패하면 부른 쪽(화면)이 문구를 보여 준다
    setState((prev) => ({ ...prev, files: prev.files.filter((f) => f.id !== file.id) }));
    logState('files.delete', `${file.name} 삭제`);
  }, []);

  const clearUploadErrors = useCallback(() => setUpload((u) => ({ ...u, errors: [] })), []);

  return { ...state, reload, upload, addFiles, removeFile, clearUploadErrors };
}
