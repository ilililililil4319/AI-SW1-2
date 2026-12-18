// TilForm — 등록/수정 화면이 같이 쓰는 폼.
// props: initialValues(빈 값 또는 기존 글), onSubmit(저장 함수), submitLabel(버튼 글자), onCancel,
//        withFiles(첨부 파일 칸을 보일지) → onSubmit(values, files, setProgress)로 고른 파일도 넘긴다
// 입력할 때마다 상태(values)가 바뀌고 → 오른쪽 "미리보기"와 글자 수가 바로 다시 그려진다.
import { useState } from 'react';
import { useForm } from '../../hooks/useForm.js';
import { validateTil } from '../../lib/validate.js';
import { CATEGORIES, LIMITS } from '../../lib/constants.js';
import { formatDate } from '../../lib/format.js';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import CategoryBadge from './CategoryBadge.jsx';
import FilePicker from './FilePicker.jsx';

export default function TilForm({ initialValues, onSubmit, submitLabel, onCancel, withFiles = false }) {
  const [files, setFiles] = useState([]); // 고른 첨부 파일 (저장 버튼을 누르면 올라감)
  const [progress, setProgress] = useState(''); // "파일 올리는 중 (1/3)"
  const { values, errors, submitting, submitError, handleChange, handleBlur, handleSubmit } = useForm({
    initialValues,
    validate: validateTil,
    onSubmit: (formValues) => onSubmit(formValues, files, (n, total) => setProgress(`파일 올리는 중 (${n}/${total})…`)),
    name: 'form',
  });
  const field = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name], disabled: submitting });

  return (
    <div className="form-layout">
      <form className="til-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        {submitError && (
          <div className="form-banner" role="alert">
            <strong>저장하지 못했습니다.</strong> {submitError}
          </div>
        )}
        <Input label="제목 *" placeholder="예) useEffect 의존성 배열" maxLength={LIMITS.titleMax + 20} hint={`${values.title.trim().length} / ${LIMITS.titleMax}자`} {...field('title')} />
        <div className="form-row">
          <Select label="분류 *" options={CATEGORIES} placeholder="골라 주세요" {...field('category')} />
          <Input label="배운 날짜 *" type="date" {...field('learned_on')} />
        </div>
        <Textarea label="내용 *" placeholder="오늘 배운 것을 내 말로 적어 보세요." hint={`${values.content.trim().length} / ${LIMITS.contentMax}자`} {...field('content')} />
        {withFiles && <FilePicker files={files} onChange={setFiles} disabled={submitting} />}
        <div className="form-actions">
          <Button type="submit" loading={submitting}>
            {submitting ? progress || '저장 중…' : submitLabel}
          </Button>
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={submitting}>
              취소
            </Button>
          )}
        </div>
      </form>

      <aside className="preview" aria-label="미리보기">
        <p className="preview-label">미리보기</p>
        <Card className="preview-card">
          <div className="til-card-top">
            {values.category ? <CategoryBadge category={values.category} /> : <span className="muted">분류 없음</span>}
            <span>{formatDate(values.learned_on)}</span>
          </div>
          <h3 className="preview-title">{values.title.trim() || '제목을 입력하면 여기에 보여요'}</h3>
          <p className="preview-content">{values.content || '내용을 입력하면 여기에 보여요'}</p>
          {files.length > 0 && <p className="muted preview-files">📎 첨부 {files.length}개</p>}
        </Card>
      </aside>
    </div>
  );
}
