// fileRules.test.js — 첨부 파일 규칙 검사 (node --test tests/unit/*.test.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFile, fileKind, fileResultMessage, formatSize, storageName, storagePath, FILE_MAX_BYTES } from '../../src/lib/fileRules.js';

test('fileKind: 형식별로 보여 주는 방법을 고른다', () => {
  assert.equal(fileKind('정보처리기사 기출.pdf', 'application/pdf'), 'pdf');
  assert.equal(fileKind('요약.PDF', ''), 'pdf');
  assert.equal(fileKind('판서.jpg', 'image/jpeg'), 'image');
  assert.equal(fileKind('메모.md', ''), 'text');
  assert.equal(fileKind('data.csv', 'text/csv'), 'text');
  assert.equal(fileKind('보고서.hwp', 'application/x-hwp'), 'other');
  assert.equal(fileKind('발표.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'), 'other');
});

test('checkFile: 빈 파일과 50MB 넘는 파일은 막는다', () => {
  assert.equal(checkFile({ name: 'a.pdf', size: 1000 }), '');
  assert.match(checkFile({ name: 'a.pdf', size: 0 }), /빈 파일/);
  assert.match(checkFile({ name: 'big.pdf', size: FILE_MAX_BYTES + 1 }), /50MB 이하/);
  assert.equal(checkFile({ name: 'edge.pdf', size: FILE_MAX_BYTES }), '');
  assert.match(checkFile(null), /골라/);
});

test('storageName: 한글·공백은 창고 이름에서 빼고 확장자는 남긴다', () => {
  assert.equal(storageName('정보처리기사 2026 기출.pdf', 1), '1-2026.pdf');
  assert.equal(storageName('React Hooks 정리 v2.PDF', 2), '2-React_Hooks_v2.pdf');
  assert.equal(storageName('한글만.hwp', 3), '3-file.hwp');
  assert.equal(storageName('noext', 4), '4-noext');
  assert.equal(storageName('.env', 5), '5-env');
  assert.match(storageName('a'.repeat(300) + '.txt', 6), /^6-a{60}\.txt$/);
});

test('storagePath: 맨 앞 폴더는 내 아이디 (DB 규칙과 맞춤)', () => {
  assert.equal(storagePath('uid-1', 8, '요약 노트.pdf', 7), 'uid-1/8/7-file.pdf');
  assert.match(storagePath('uid-1', 8, 'x.png'), /^uid-1\/8\/\d+-x\.png$/);
});

test('formatSize: 읽기 쉬운 크기', () => {
  assert.equal(formatSize(512), '512 B');
  assert.equal(formatSize(2048), '2 KB');
  assert.equal(formatSize(5 * 1024 * 1024), '5.0 MB');
});

test('fileResultMessage: 저장 뒤 알림 (첨부 개수, 실패하면 빨간 알림)', () => {
  assert.deepEqual(fileResultMessage('저장했습니다.', 0, []), ['저장했습니다.', 'success']);
  assert.deepEqual(fileResultMessage('저장했습니다.', 2, []), ['저장했습니다. (첨부 2개)', 'success']);
  const [message, type] = fileResultMessage('수정했습니다.', 1, [{ name: 'a.pdf', message: '권한이 없습니다.' }]);
  assert.equal(type, 'error');
  assert.match(message, /파일 1개를 올리지 못했습니다.*권한이 없습니다/);
});
